import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getCustomerData, getInventoryData, getEmployeeData, getFeedbackData } from "./data"

export interface ActionItem {
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  owner: string
  estimatedImpact: string
}

/**
 * Generates actionable items for C-level executives using LLM analysis
 * Analyzes all business data to recommend specific actions
 */
export async function generateExecutiveActionItems(): Promise<ActionItem[]> {
  try {
    // Load all data sources
    const customerData = getCustomerData()
    const inventoryData = getInventoryData()
    const employeeData = getEmployeeData()
    const feedbackData = getFeedbackData()

    // Prepare comprehensive data context for LLM
    const dataContext = `
# BUSINESS DATA SNAPSHOT

## Customer Metrics
- Overall Conversion Rate: ${customerData.metrics.overallConversionRate}%
- Previous Week Conversion Rate: ${customerData.metrics.previousWeekConversionRate}%
- Conversion Trend: ${customerData.metrics.conversionTrend}
- Cart Abandonment Rate: ${customerData.metrics.cartAbandonmentRate}%
- Browsing vs Buying Gap: ${customerData.metrics.browsingVsBuyingGap}%
- Return Rate: ${customerData.metrics.returnRate}%
- Repeat Purchase Rate: ${customerData.metrics.repeatPurchaseRate}%
- Average Order Value: $${customerData.metrics.averageOrderValue}

## Inventory Metrics
- Out of Stock Items: ${inventoryData.metrics.totalStockouts}
- Low Stock Items: ${inventoryData.metrics.totalLowStock}
- Overstock Items: ${inventoryData.metrics.totalOverstock}
- Stockout Risk Items: ${inventoryData.metrics.stockoutRiskItems}
- Inventory Health Score: ${inventoryData.metrics.inventoryHealthScore}/100
- Revenue at Risk (Stockouts): $${inventoryData.metrics.revenueAtRiskStockouts.toLocaleString()}
- Revenue at Risk (Returns): $${inventoryData.metrics.revenueAtRiskReturns.toLocaleString()}

## Employee Metrics
- Turnover Rate: ${employeeData.metrics.turnoverRate}%
- Previous Quarter Turnover: ${employeeData.metrics.previousQuarterTurnoverRate}%
- High Stress Employees: ${employeeData.metrics.highStressEmployees}
- Customer Complaints Linked to Staff: ${employeeData.metrics.customerComplaintsLinkedToStaff}
- Training Gaps: New System (${employeeData.metrics.trainingGaps.newSystem}), Customer Service (${employeeData.metrics.trainingGaps.customerService}), Inventory Management (${employeeData.metrics.trainingGaps.inventoryManagement})
- Turnover by Role: Sales Associate (${employeeData.metrics.turnoverByRole['Sales Associate']}%)
- Average Schedule Predictability: ${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%

## Customer Feedback Metrics
- Average Rating: ${feedbackData.metrics.averageRating.toFixed(1)}/5.0
- Sentiment: Positive (${feedbackData.metrics.sentimentDistribution.positive}), Negative (${feedbackData.metrics.sentimentDistribution.negative})
- Top Issues: ${feedbackData.metrics.topIssues.join(', ')}
- Resolution Rate: ${(feedbackData.metrics.resolutionRate * 100).toFixed(0)}%
`

    const systemPrompt = `You are a strategic business consultant for a C-level executive team. Your role is to analyze business data and recommend SPECIFIC, ACTIONABLE items that will have measurable business impact.

ANALYSIS CRITERIA:
1. Root Cause: Identify underlying issues, not just symptoms
2. Business Impact: Focus on revenue, customer satisfaction, operational efficiency
3. Feasibility: Recommend actions that can be implemented within 30-90 days
4. Measurability: Actions should have clear success metrics

ACTION ITEM PRIORITIES:
- "high": Critical for business performance, immediate action needed
- "medium": Important for growth, action needed within 30 days
- "low": Beneficial improvement, can be scheduled

OWNER TYPES:
- "Marketing Team" - for customer acquisition, conversion, campaigns
- "Operations Team" - for inventory, supply chain, processes
- "HR Team" - for employee issues, training, retention
- "Sales Team" - for customer service, sales processes
- "Executive Team" - for strategic, cross-functional initiatives

OUTPUT FORMAT:
Return EXACTLY 5-6 action items as a JSON array. Each item must have:
{
  "priority": "high" | "medium" | "low",
  "title": "Clear, action-oriented title (max 60 chars)",
  "description": "Specific action with expected outcome (100-150 chars)",
  "owner": "Team responsible for execution",
  "estimatedImpact": "Expected business impact (e.g., 'Reduce turnover by 10%', 'Increase conversion by 2%')"
}

GUIDELINES:
- Be specific and actionable (not vague like "improve performance")
- Include expected outcomes and metrics
- Prioritize by business impact
- Ensure actions are realistic and achievable
- Focus on quick wins and strategic initiatives`

    const userPrompt = `Analyze the following business data and recommend 5-6 specific action items for executive decision-making:

${dataContext}

Return your response as a valid JSON array of 5-6 action items. No additional text, just the JSON array.`

    // Initialize LLM
    const llm = new ChatOpenAI({
      openAIApiKey: OPENAI_API_KEY,
      modelName: DEFAULT_MODEL,
      temperature: 0.4, // Slightly higher for creative but focused recommendations
    })

    // Generate action items
    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' 
      ? response.content 
      : response.content.toString()

    // Parse JSON response
    let jsonContent = content.trim()
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '')
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '')
    }

    const actionItems: ActionItem[] = JSON.parse(jsonContent)

    // Validate we have 5-6 action items
    if (!Array.isArray(actionItems) || actionItems.length < 5 || actionItems.length > 6) {
      console.warn(`LLM returned ${actionItems.length} action items, expected 5-6`)
    }

    // Validate action item structure
    actionItems.forEach((item, index) => {
      if (!item.priority || !item.title || !item.description || !item.owner || !item.estimatedImpact) {
        throw new Error(`Action item ${index} is missing required fields`)
      }
      if (!['high', 'medium', 'low'].includes(item.priority)) {
        throw new Error(`Action item ${index} has invalid priority: ${item.priority}`)
      }
    })

    return actionItems

  } catch (error) {
    console.error('Error generating executive action items:', error)
    
    // Fallback to basic action items if LLM fails
    return getFallbackActionItems()
  }
}

/**
 * Fallback action items in case LLM generation fails
 */
function getFallbackActionItems(): ActionItem[] {
  return [
    {
      priority: 'high',
      title: 'Launch Conversion Recovery Campaign',
      description: 'Implement targeted email and retargeting campaigns to recover declining conversion rate. Focus on cart abandoners.',
      owner: 'Marketing Team',
      estimatedImpact: 'Increase conversion by 1-2%'
    },
    {
      priority: 'high',
      title: 'Accelerate Critical Inventory Replenishment',
      description: 'Fast-track orders for high-demand items at stockout risk. Prioritize items with highest revenue impact.',
      owner: 'Operations Team',
      estimatedImpact: 'Prevent $45K revenue loss'
    },
    {
      priority: 'high',
      title: 'Implement Sales Associate Retention Program',
      description: 'Launch retention initiative for Sales Associates with focus on Mall Location (50% turnover). Include compensation review.',
      owner: 'HR Team',
      estimatedImpact: 'Reduce turnover by 15%'
    },
    {
      priority: 'medium',
      title: 'Deploy Mandatory Training Program',
      description: 'Roll out new system and customer service training for 4 employees with gaps. Set 30-day completion deadline.',
      owner: 'HR Team',
      estimatedImpact: 'Improve service quality, reduce complaints'
    },
    {
      priority: 'medium',
      title: 'Optimize Inventory Allocation',
      description: 'Rebalance overstock items across stores and implement dynamic pricing for slow-moving inventory.',
      owner: 'Operations Team',
      estimatedImpact: 'Free up $30K in working capital'
    },
    {
      priority: 'medium',
      title: 'Enhance Customer Return Process',
      description: 'Analyze return patterns and implement quality checks for high-return categories (Fashion 12.3%).',
      owner: 'Operations Team',
      estimatedImpact: 'Reduce return rate by 2-3%'
    }
  ]
}

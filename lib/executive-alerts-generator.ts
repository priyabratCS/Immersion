import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getCustomerData, getInventoryData, getEmployeeData, getFeedbackData } from "./data"

export interface ExecutiveAlert {
  type: 'critical' | 'warning'
  title: string
  message: string
}

/**
 * Generates top 4 critical alerts for C-level executives using LLM analysis
 * Analyzes all business data to identify the most impactful issues
 */
export async function generateExecutiveAlerts(): Promise<ExecutiveAlert[]> {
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
- Total Customers: ${customerData.customers.length}
- Customers with Cart Items: ${customerData.customers.filter((c: any) => c.cartItems && c.cartItems.length > 0).length}

## Inventory Metrics
- Total Items: ${inventoryData.inventory.length}
- Out of Stock Items: ${inventoryData.metrics.totalStockouts}
- Low Stock Items: ${inventoryData.metrics.totalLowStock}
- Overstock Items: ${inventoryData.metrics.totalOverstock}
- Critical Stock Items: ${inventoryData.metrics.totalCritical}
- Stockout Risk Items: ${inventoryData.metrics.stockoutRiskItems}
- Inventory Health Score: ${inventoryData.metrics.inventoryHealthScore}/100
- Revenue at Risk (Stockouts): $${inventoryData.metrics.revenueAtRiskStockouts.toLocaleString()}
- Revenue at Risk (Returns): $${inventoryData.metrics.revenueAtRiskReturns.toLocaleString()}
- High-demand items at risk: ${inventoryData.inventory.filter((i: any) => i.status === 'critical' || i.status === 'out_of_stock').map((i: any) => i.productName).join(', ')}

## Employee Metrics
- Total Employees: ${employeeData.metrics.totalEmployees}
- Active Employees: ${employeeData.metrics.activeEmployees}
- Turnover Rate: ${employeeData.metrics.turnoverRate}%
- Previous Quarter Turnover: ${employeeData.metrics.previousQuarterTurnoverRate}%
- Turnover Trend: ${employeeData.metrics.turnoverTrend}
- High Stress Employees: ${employeeData.metrics.highStressEmployees}
- Customer Complaints Linked to Staff: ${employeeData.metrics.customerComplaintsLinkedToStaff}
- Average Schedule Predictability: ${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%
- Training Gaps: New System (${employeeData.metrics.trainingGaps.newSystem}), Customer Service (${employeeData.metrics.trainingGaps.customerService}), Inventory Management (${employeeData.metrics.trainingGaps.inventoryManagement})
- Turnover by Role: ${JSON.stringify(employeeData.metrics.turnoverByRole)}
- Turnover by Region: ${JSON.stringify(employeeData.metrics.turnoverByRegion)}
- Turnover by Store: ${JSON.stringify(employeeData.metrics.turnoverByStore)}
- Employee Stress vs CX Correlation: ${(employeeData.metrics.employeeStressVsCXCorrelation * 100).toFixed(0)}%

## Customer Feedback Metrics
- Total Feedback: ${feedbackData.feedbacks.length}
- Average Rating: ${feedbackData.metrics.averageRating.toFixed(1)}/5.0
- Sentiment Distribution: Positive (${feedbackData.metrics.sentimentDistribution.positive}), Negative (${feedbackData.metrics.sentimentDistribution.negative}), Neutral (${feedbackData.metrics.sentimentDistribution.neutral})
- Common Complaints: ${feedbackData.metrics.commonComplaints.join(', ')}
- Top Praised Aspects: ${feedbackData.metrics.topPraisedAspects.join(', ')}
`

    const systemPrompt = `You are a strategic business analyst for a C-level executive team. Your role is to analyze comprehensive business data and identify the TOP 4 most critical issues that require immediate executive attention.

ANALYSIS CRITERIA:
1. Business Impact: Revenue risk, customer satisfaction, operational efficiency
2. Urgency: Immediate action required vs. monitoring needed
3. Cross-functional Impact: Issues affecting multiple departments
4. Trend Direction: Worsening trends are more critical

ALERT TYPES:
- "critical": Immediate action required, significant business impact
- "warning": Important issue requiring attention, moderate impact

OUTPUT FORMAT:
Return EXACTLY 4 alerts as a JSON array. Each alert must have:
{
  "type": "critical" or "warning",
  "title": "Brief, impactful title (max 50 chars)",
  "message": "Detailed message with specific metrics and context (100-150 chars)"
}

GUIDELINES:
- Use specific numbers and percentages from the data
- Be executive-friendly: clear, concise, actionable
- Prioritize by business impact (revenue, customers, operations)
- Focus on trends and changes, not just static metrics
- Identify root causes when possible`

    const userPrompt = `Analyze the following business data and identify the TOP 4 most critical issues for executive attention:

${dataContext}

Return your response as a valid JSON array of exactly 4 alerts. No additional text, just the JSON array.`

    // Initialize LLM
    const llm = new ChatOpenAI({
      openAIApiKey: OPENAI_API_KEY,
      modelName: DEFAULT_MODEL,
      temperature: 0.3, // Lower temperature for more consistent, factual output
    })

    // Generate alerts
    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' 
      ? response.content 
      : response.content.toString()

    // Parse JSON response
    // Remove markdown code blocks if present
    let jsonContent = content.trim()
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '')
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '')
    }

    const alerts: ExecutiveAlert[] = JSON.parse(jsonContent)

    // Validate we have exactly 4 alerts
    if (!Array.isArray(alerts) || alerts.length !== 4) {
      throw new Error('LLM did not return exactly 4 alerts')
    }

    // Validate alert structure
    alerts.forEach((alert, index) => {
      if (!alert.type || !alert.title || !alert.message) {
        throw new Error(`Alert ${index} is missing required fields`)
      }
      if (alert.type !== 'critical' && alert.type !== 'warning') {
        throw new Error(`Alert ${index} has invalid type: ${alert.type}`)
      }
    })

    return alerts

  } catch (error) {
    console.error('Error generating executive alerts:', error)
    
    // Fallback to basic alerts if LLM fails
    return getFallbackAlerts()
  }
}

/**
 * Fallback alerts in case LLM generation fails
 */
function getFallbackAlerts(): ExecutiveAlert[] {
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()
  const employeeData = getEmployeeData()

  const conversionChange = customerData.metrics.conversionTrend === 'down' 
    ? `-${((customerData.metrics.previousWeekConversionRate - customerData.metrics.overallConversionRate) / customerData.metrics.previousWeekConversionRate * 100).toFixed(1)}%`
    : `+${((customerData.metrics.overallConversionRate - customerData.metrics.previousWeekConversionRate) / customerData.metrics.previousWeekConversionRate * 100).toFixed(1)}%`

  return [
    {
      type: 'critical',
      title: 'Conversion Rate Declining',
      message: `Conversion rate dropped ${conversionChange} week-over-week to ${customerData.metrics.overallConversionRate}%. Immediate attention required.`
    },
    {
      type: 'critical',
      title: 'High Employee Turnover',
      message: `Turnover rate at ${employeeData.metrics.turnoverRate}%, up from ${employeeData.metrics.previousQuarterTurnoverRate}%. Sales Associate role at 25%.`
    },
    {
      type: 'critical',
      title: 'Inventory Stockout Risk',
      message: `${inventoryData.metrics.stockoutRiskItems} high-demand items at risk. $${inventoryData.metrics.revenueAtRiskStockouts.toLocaleString()} revenue at risk.`
    },
    {
      type: 'warning',
      title: 'High Cart Abandonment',
      message: `Cart abandonment at ${customerData.metrics.cartAbandonmentRate}% with ${customerData.metrics.browsingVsBuyingGap}% browsing-buying gap.`
    }
  ]
}

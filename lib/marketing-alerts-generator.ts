import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getCustomerData, getInventoryData, getFeedbackData } from "./data"

export interface MarketingAlert {
  type: 'critical' | 'warning' | 'info'
  title: string
  message: string
}

export async function generateMarketingAlerts(): Promise<MarketingAlert[]> {
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()
  const feedbackData = getFeedbackData()

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.7,
  })

  // Prepare data summary for LLM
  const customerSummary = {
    overallConversionRate: customerData.metrics.overallConversionRate,
    cartAbandonmentRate: customerData.metrics.cartAbandonmentRate,
    returnRate: customerData.metrics.returnRate,
    averageOrderValue: customerData.metrics.averageOrderValue,
    browsingVsBuyingGap: customerData.metrics.browsingVsBuyingGap,
    discountSensitivity: customerData.metrics.discountSensitivity,
    categoryReturnRates: customerData.metrics.categoryReturnRates,
    returnReasons: customerData.metrics.returnReasons
  }

  const inventorySummary = {
    outOfStockCount: inventoryData.inventory.filter((item: any) => 
      item.status === 'out_of_stock' || item.status === 'critical'
    ).length,
    overstockCount: inventoryData.inventory.filter((item: any) => 
      item.status === 'overstock'
    ).length,
    totalProducts: inventoryData.inventory.length
  }

  const feedbackSummary = {
    totalFeedbacks: feedbackData.metrics.totalFeedbacks,
    averageRating: feedbackData.metrics.averageRating,
    sentimentDistribution: feedbackData.metrics.sentimentDistribution,
    channelDistribution: feedbackData.metrics.channelDistribution,
    categoryDistribution: feedbackData.metrics.categoryDistribution,
    resolutionRate: feedbackData.metrics.resolutionRate,
    averageResponseTime: feedbackData.metrics.averageResponseTime,
    topIssues: feedbackData.metrics.topIssues
  }

  const prompt = `You are a marketing manager AI assistant. Analyze the following customer, inventory, and feedback data to generate exactly 4 marketing alerts that require attention.

CUSTOMER DATA:
${JSON.stringify(customerSummary, null, 2)}

INVENTORY DATA:
${JSON.stringify(inventorySummary, null, 2)}

FEEDBACK DATA:
${JSON.stringify(feedbackSummary, null, 2)}

Generate exactly 4 marketing alerts. Each alert should:
1. Have ONE title (concise, action-oriented)
2. Have ONE sentence message (clear, specific, data-driven)
3. Be relevant to marketing concerns (conversion, customer satisfaction, campaigns, product descriptions, returns, etc.)
4. Indicate appropriate urgency level (critical/warning/info)
5. Reference specific data points from the provided data

Focus on:
- Conversion and engagement issues
- Customer feedback and sentiment problems
- Product description or content quality issues
- Campaign performance concerns
- Return rate and customer satisfaction issues
- Inventory affecting marketing campaigns

Respond in JSON format:
[
  {
    "type": "critical" or "warning" or "info",
    "title": "Alert title (one line)",
    "message": "One sentence describing the issue with specific data"
  }
]

Only respond with valid JSON array, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a marketing manager AI assistant. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    // Extract JSON from response
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const alerts = JSON.parse(jsonMatch[0])
      return alerts.map((alert: any) => ({
        type: alert.type || 'warning',
        title: alert.title,
        message: alert.message
      }))
    }
    
    // Fallback alerts if LLM fails
    return generateFallbackAlerts(customerData, inventoryData, feedbackData)
  } catch (error) {
    console.error('Error generating marketing alerts:', error)
    return generateFallbackAlerts(customerData, inventoryData, feedbackData)
  }
}

function generateFallbackAlerts(customerData: any, inventoryData: any, feedbackData: any): MarketingAlert[] {
  const outOfStockItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'out_of_stock' || item.status === 'critical'
  )

  return [
    {
      type: 'warning',
      title: 'Campaign Driving Traffic to Out-of-Stock Items',
      message: `${outOfStockItems.length} items in campaigns are currently out of stock or critically low, potentially wasting marketing spend.`
    },
    {
      type: 'warning',
      title: 'High Return Rates Due to Product Description Issues',
      message: `Return rate is ${customerData.metrics.returnRate}% with "Not as described" being a top reason, indicating product description quality problems.`
    },
    {
      type: 'critical',
      title: 'Conversion Rate Below Target',
      message: `Overall conversion rate dropped to ${customerData.metrics.overallConversionRate}%, significantly below industry standards and requiring immediate attention.`
    },
    {
      type: 'info',
      title: 'Negative Customer Feedback Increasing',
      message: `Customer feedback shows ${feedbackData.metrics.sentimentDistribution.negative} negative reviews out of ${feedbackData.metrics.totalFeedbacks} total, with product description errors being a top issue.`
    }
  ]
}





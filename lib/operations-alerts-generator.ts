import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getCustomerData, getInventoryData } from "./data"

export interface OperationAlert {
  type: 'critical' | 'warning' | 'info'
  title: string
  message: string
  skus: string[]
  products: string[]
}

export async function generateOperationsAlerts(): Promise<OperationAlert[]> {
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.7,
  })

  // Prepare data summary for LLM
  const inventorySummary = inventoryData.inventory.map((item: any) => ({
    sku: item.sku,
    productName: item.productName,
    currentStock: item.currentStock,
    minThreshold: item.minThreshold,
    maxThreshold: item.maxThreshold,
    status: item.status,
    salesVelocity7Days: item.salesVelocity7Days,
    salesVelocity14Days: item.salesVelocity14Days,
    leadTimeDays: item.leadTimeDays,
    dataFreshnessHours: item.dataFreshnessHours
  }))

  const customerSummary = {
    overallConversionRate: customerData.metrics.overallConversionRate,
    cartAbandonmentRate: customerData.metrics.cartAbandonmentRate,
    returnRate: customerData.metrics.returnRate,
    averageOrderValue: customerData.metrics.averageOrderValue,
    conversionTrend: customerData.metrics.conversionTrend
  }

  const prompt = `You are an operations manager AI assistant. Analyze the following inventory and customer data to generate 4 critical alerts that require immediate action.

INVENTORY DATA:
${JSON.stringify(inventorySummary, null, 2)}

CUSTOMER METRICS:
${JSON.stringify(customerSummary, null, 2)}

Generate exactly 4 actionable alerts for an operations manager. Each alert should:
1. Be specific and actionable
2. Include product names with their SKUs (format: "Product Name (SKU-XXX)")
3. Reference specific data points
4. Indicate urgency (critical/warning)
5. Be relevant to operations (stockouts, overstock, supply chain, data quality, etc.)

Respond in JSON format:
[
  {
    "type": "critical" or "warning",
    "title": "Alert title",
    "message": "Detailed message with product names and SKUs",
    "skus": ["SKU-001", "SKU-002"],
    "products": ["Product Name (SKU-001)", "Product Name (SKU-002)"]
  }
]

Only respond with valid JSON array, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are an operations manager AI assistant. Always respond with valid JSON only."),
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
        message: alert.message,
        skus: alert.skus || [],
        products: alert.products || []
      }))
    }
    
    // Fallback alerts if LLM fails
    return generateFallbackAlerts(inventoryData, customerData)
  } catch (error) {
    console.error('Error generating operations alerts:', error)
    return generateFallbackAlerts(inventoryData, customerData)
  }
}

function generateFallbackAlerts(inventoryData: any, customerData: any): OperationAlert[] {
  const criticalItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'critical' || item.status === 'out_of_stock'
  )
  const overstockItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'overstock'
  )
  const staleDataItems = inventoryData.inventory.filter((item: any) => 
    item.dataFreshnessHours > 24
  )

  return [
    {
      type: 'critical',
      title: 'Critical Stock Items Requiring Immediate Reorder',
      message: `${criticalItems.length} items are at critical stock levels or out of stock. Immediate reorder required to prevent stockouts.`,
      skus: criticalItems.slice(0, 3).map((item: any) => item.sku),
      products: criticalItems.slice(0, 3).map((item: any) => `${item.productName} (${item.sku})`)
    },
    {
      type: 'warning',
      title: 'Overstock Risk in Slow-Moving Items',
      message: `${overstockItems.length} items are overstocked, tying up capital and storage space. Consider promotional pricing or markdowns.`,
      skus: overstockItems.slice(0, 3).map((item: any) => item.sku),
      products: overstockItems.slice(0, 3).map((item: any) => `${item.productName} (${item.sku})`)
    },
    {
      type: 'warning',
      title: 'Stale Inventory Data Detected',
      message: `${staleDataItems.length} items have data freshness > 24 hours. Last update may be inaccurate, affecting decision-making.`,
      skus: staleDataItems.slice(0, 3).map((item: any) => item.sku),
      products: staleDataItems.slice(0, 3).map((item: any) => `${item.productName} (${item.sku})`)
    },
    {
      type: 'critical',
      title: 'High Cart Abandonment Rate Impacting Operations',
      message: `Cart abandonment rate is ${customerData.metrics.cartAbandonmentRate}%. This may indicate inventory availability issues or checkout problems affecting operations.`,
      skus: [],
      products: []
    }
  ]
}





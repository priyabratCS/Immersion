import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getInventoryData, getCustomerData } from "./data"
import type { Customer } from "./data"

export interface CustomerInsights {
  customerName: string
  loyaltyTier: string
  tierBenefits: string[]
  activeDiscounts: string[]
  suggestedProducts: {
    productName: string
    sku: string
    category: string
    reason: string
  }[]
  purchasePatterns: string[]
  salesTips: string[]
  keyInformation: string[]
  customerPreferences: string[]
}

export async function generateCustomerInsights(customer: Customer): Promise<CustomerInsights> {
  const inventoryData = getInventoryData()
  const customerData = getCustomerData()
  
  // Get all available products for suggestions
  const allProducts = inventoryData.inventory.map((item: any) => ({
    sku: item.sku,
    productName: item.productName,
    category: item.category,
    description: item.description || ''
  }))

  // Check discount eligibility
  const isEligibleForDiscount = 
    (customer.onlineShoppingFrequency === 0) || 
    (customer.shoppingMode === 'offline') ||
    (!customer.onlineShoppingFrequency && customer.channel === 'Store')

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.7,
  })

  const purchaseHistorySummary = customer.purchaseHistory?.map((order: any) => ({
    date: order.date,
    total: order.total,
    items: order.items
  })) || []

  const browsingHistorySummary = customer.browsingHistory?.map((item: any) => ({
    productName: item.productName,
    category: item.category,
    addedToCart: item.addedToCart,
    purchased: item.purchased
  })) || []

  const prompt = `You are a sales intelligence assistant. Generate comprehensive customer insights for a sales executive.

CUSTOMER INFORMATION:
- Name: ${customer.name}
- Email: ${customer.email}
- Loyalty Tier: ${customer.loyaltyTier}
- Total Spent: $${customer.totalSpent}
- Total Orders: ${customer.totalOrders}
- Last Purchase: ${customer.lastPurchaseDate}
- Preferences: ${customer.preferences.join(', ')}
- Shopping Mode: ${customer.shoppingMode || customer.channel || 'Unknown'}
- Online Shopping Frequency: ${customer.onlineShoppingFrequency || 0}
- Discount Sensitivity: ${customer.discountSensitivity}
- Purchase History: ${JSON.stringify(purchaseHistorySummary)}
- Browsing History: ${JSON.stringify(browsingHistorySummary)}
- Cart Items: ${JSON.stringify(customer.cartItems || [])}
- Returns: ${JSON.stringify(customer.returns || [])}

AVAILABLE PRODUCTS:
${JSON.stringify(allProducts.slice(0, 50), null, 2)}

DISCOUNT ELIGIBILITY: ${isEligibleForDiscount ? 'YES - Eligible for 50% discount on first online purchase' : 'NO'}

Generate comprehensive customer insights including:
1. Loyalty Tier Benefits: 3-4 key benefits of their current tier
2. Active Discounts: List of available discounts (include the 50% first-time online discount if eligible)
3. Suggested Products: 4-6 product recommendations based on purchase history, browsing history, and preferences
4. Purchase Patterns: 3-4 insights about their buying behavior
5. Sales Tips: 4-5 tips for the sales executive on how to approach this customer
6. Key Information: 3-4 important facts the executive should know
7. Customer Preferences: Summary of preferences and interests

Respond in JSON format:
{
  "customerName": "${customer.name}",
  "loyaltyTier": "${customer.loyaltyTier}",
  "tierBenefits": ["Benefit 1", "Benefit 2"],
  "activeDiscounts": ["Discount 1", "Discount 2"],
  "suggestedProducts": [
    {
      "productName": "Product Name",
      "sku": "SKU-XXX",
      "category": "Category",
      "reason": "Why this product is recommended"
    }
  ],
  "purchasePatterns": ["Pattern 1", "Pattern 2"],
  "salesTips": ["Tip 1", "Tip 2"],
  "keyInformation": ["Info 1", "Info 2"],
  "customerPreferences": ["Preference 1", "Preference 2"]
}

Only respond with valid JSON, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a sales intelligence assistant. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    
    throw new Error('Failed to parse customer insights')
  } catch (error) {
    console.error('Error generating customer insights:', error)
    // Return fallback insights
    return {
      customerName: customer.name,
      loyaltyTier: customer.loyaltyTier,
      tierBenefits: [
        `${customer.loyaltyTier} tier benefits`,
        'Priority customer support',
        'Exclusive offers'
      ],
      activeDiscounts: isEligibleForDiscount 
        ? ['50% discount on first online purchase']
        : ['Standard pricing applies'],
      suggestedProducts: customer.preferences.slice(0, 3).map((pref: string) => {
        const matchingProduct = allProducts.find((p: any) => 
          p.category.toLowerCase().includes(pref.toLowerCase())
        )
        return matchingProduct ? {
          productName: matchingProduct.productName,
          sku: matchingProduct.sku,
          category: matchingProduct.category,
          reason: `Based on ${pref} preference`
        } : null
      }).filter(Boolean).slice(0, 4),
      purchasePatterns: [
        `Average order value: $${(customer.totalSpent / customer.totalOrders).toFixed(2)}`,
        `Total orders: ${customer.totalOrders}`,
        `Last purchase: ${customer.lastPurchaseDate}`
      ],
      salesTips: [
        `Focus on ${customer.preferences.join(' and ')} categories`,
        `Emphasize value and quality`,
        `Highlight loyalty tier benefits`
      ],
      keyInformation: [
        `Loyalty tier: ${customer.loyaltyTier}`,
        `Total customer value: $${customer.totalSpent}`,
        `Total orders: ${customer.totalOrders}`
      ],
      customerPreferences: customer.preferences
    }
  }
}





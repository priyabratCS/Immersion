import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getInventoryData } from "./data"

export interface ProductSearchResult {
  productName: string
  sku: string
  category: string
  relevance: number
}

export interface ProductKnowledgeGuide {
  productName: string
  useCases: string[]
  advantages: string[]
  salesPitch: string
  keyFeatures: string[]
  targetCustomers: string[]
  pricingTips: string[]
}

export async function searchProducts(query: string): Promise<ProductSearchResult[]> {
  const inventoryData = getInventoryData()
  
  // Get all products
  const allProducts = inventoryData.inventory.map((item: any) => ({
    sku: item.sku,
    productName: item.productName,
    category: item.category,
    description: item.description || ''
  }))

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.3,
  })

  const prompt = `You are a product search assistant. Given a user query and a list of products, find the most relevant products.

USER QUERY: "${query}"

AVAILABLE PRODUCTS:
${JSON.stringify(allProducts, null, 2)}

Return a JSON array of the most relevant products (up to 10), ordered by relevance. Each product should include:
- productName: The exact product name from the list
- sku: The SKU from the list
- category: The category from the list
- relevance: A number from 0-100 indicating how relevant the product is to the query

Respond in JSON format:
[
  {
    "productName": "Product Name",
    "sku": "SKU-XXX",
    "category": "Category",
    "relevance": 95
  }
]

Only respond with valid JSON array, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a product search assistant. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const results = JSON.parse(jsonMatch[0])
      return results.filter((r: any) => r.relevance > 30) // Filter out low relevance results
    }
    
    // Fallback: simple text matching
    return allProducts
      .filter((p: any) => 
        p.productName.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(query.toLowerCase()))
      )
      .slice(0, 10)
      .map((p: any) => ({
        productName: p.productName,
        sku: p.sku,
        category: p.category,
        relevance: 80
      }))
  } catch (error) {
    console.error('Error searching products:', error)
    // Fallback: simple text matching
    return allProducts
      .filter((p: any) => 
        p.productName.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 10)
      .map((p: any) => ({
        productName: p.productName,
        sku: p.sku,
        category: p.category,
        relevance: 80
      }))
  }
}

export async function generateProductKnowledgeGuide(
  productName: string,
  sku: string,
  category: string
): Promise<ProductKnowledgeGuide> {
  const inventoryData = getInventoryData()
  const product = inventoryData.inventory.find((item: any) => item.sku === sku)
  
  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.7,
  })

  const prompt = `You are a sales training assistant. Generate a comprehensive knowledge guide for a sales representative about a product.

PRODUCT INFORMATION:
- Name: ${productName}
- SKU: ${sku}
- Category: ${category}
${product ? `- Description: ${product.description || 'N/A'}` : ''}
${product ? `- Current Stock: ${product.currentStock}` : ''}

Generate a comprehensive sales knowledge guide including:
1. Use Cases: 3-5 specific use cases where this product would be valuable
2. Advantages: 4-6 key advantages and benefits of this product
3. Sales Pitch: A compelling 2-3 sentence sales pitch
4. Key Features: 4-6 important features to highlight
5. Target Customers: 3-4 types of customers who would benefit most
6. Pricing Tips: 2-3 tips on how to position the pricing

Respond in JSON format:
{
  "productName": "${productName}",
  "useCases": ["Use case 1", "Use case 2"],
  "advantages": ["Advantage 1", "Advantage 2"],
  "salesPitch": "Compelling sales pitch here...",
  "keyFeatures": ["Feature 1", "Feature 2"],
  "targetCustomers": ["Customer type 1", "Customer type 2"],
  "pricingTips": ["Tip 1", "Tip 2"]
}

Only respond with valid JSON, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a sales training assistant. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    
    throw new Error('Failed to parse product knowledge guide')
  } catch (error) {
    console.error('Error generating product knowledge guide:', error)
    // Return fallback guide
    return {
      productName,
      useCases: [
        `Ideal for customers looking for ${category} products`,
        `Perfect for everyday use`,
        `Great for gift purchases`
      ],
      advantages: [
        `High-quality ${category} product`,
        `Reliable and durable`,
        `Good value for money`
      ],
      salesPitch: `This ${productName} is an excellent choice for customers seeking quality ${category} products. It offers great value and reliability.`,
      keyFeatures: [
        `Premium ${category} product`,
        `Durable construction`,
        `User-friendly design`
      ],
      targetCustomers: [
        `Customers interested in ${category}`,
        `Value-conscious shoppers`,
        `Quality-focused buyers`
      ],
      pricingTips: [
        `Emphasize the value proposition`,
        `Highlight quality over price`
      ]
    }
  }
}





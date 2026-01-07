import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"

export interface ProductMismatch {
  sku: string
  productName: string
  issue: 'mismatched' | 'unclear' | 'missing'
  reason: string
}

export async function checkProductDescriptionMismatch(
  productName: string,
  description: string | undefined
): Promise<{ issue: 'missing' | 'mismatched' | 'unclear' | 'ok'; reason: string }> {
  // Check if description is missing
  if (!description || description.trim() === '') {
    return {
      issue: 'missing',
      reason: 'Description is missing'
    }
  }

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.3,
  })

  const prompt = `You are a product data quality checker. Analyze if the product description matches the product name.

Product Name: "${productName}"
Product Description: "${description}"

Determine the issue type:
1. "mismatched" - if the description describes a DIFFERENT product than the product name (e.g., product name is "Laptop" but description talks about "Running Shoes")
2. "unclear" - if the description is vague, generic, or doesn't provide clear information about the product
3. "ok" - if the description accurately and clearly describes the product name

Examples of mismatched:
- Product: "Laptop Computer" but description talks about "bluetooth speaker" or "running shoes"
- Product: "Winter Jacket" but description talks about "coffee maker" or "garden tools"

Examples of unclear:
- Description is too generic: "This is a great product" or "High quality item"
- Description doesn't provide specific details about the product

Respond in JSON format:
{
  "issue": "mismatched" or "unclear" or "ok",
  "reason": "Brief explanation of the issue or 'Description is accurate and clear' if ok"
}

Only respond with valid JSON, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a product data quality checker. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0])
      return {
        issue: result.issue === 'mismatched' ? 'mismatched' : 
               result.issue === 'unclear' ? 'unclear' : 'ok',
        reason: result.reason || 'No issue detected'
      }
    }
    
    return {
      issue: 'unclear',
      reason: 'Unable to analyze description'
    }
  } catch (error) {
    console.error('Error checking product description:', error)
    return {
      issue: 'unclear',
      reason: 'Error analyzing description'
    }
  }
}

export async function generateProductDescription(
  productName: string,
  category: string,
  price: number
): Promise<string> {
  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.7,
  })

  const prompt = `Generate a clear, accurate, and compelling product description for the following product:

Product Name: "${productName}"
Category: "${category}"
Price: $${price}

Requirements:
- Accurately describe the product based on the name
- Be clear and informative (2-3 sentences)
- Highlight key features and benefits
- Professional tone suitable for e-commerce

Generate only the description text, no additional formatting or labels.`

  try {
    const messages = [
      new SystemMessage("You are a product description writer. Generate clear, accurate product descriptions."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    return content.trim()
  } catch (error) {
    console.error('Error generating product description:', error)
    return 'Unable to generate description. Please write one manually.'
  }
}



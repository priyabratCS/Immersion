import { ChatOpenAI } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getCustomerData, getInventoryData, getFeedbackData } from "./data"

export interface CampaignSuggestion {
  title: string
  channel: 'Email' | 'Social Media' | 'Website' | 'In-Store' | 'All Channels'
  description: string
  targetAudience: string
  keyMetrics: string[]
}

export interface CampaignContent {
  title: string
  description: string
  channels: string[]
  hashtags: string[]
  content: {
    email?: string
    socialMedia?: string
    website?: string
    inStore?: string
  }
  targetAudience: string
  keyMessages: string[]
  callToAction: string
}

export async function generateCampaignSuggestions(): Promise<CampaignSuggestion[]> {
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()
  const feedbackData = getFeedbackData()

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.8,
  })

  const prompt = `You are a marketing strategist. Analyze the following business data and generate 4 creative, actionable campaign ideas.

CUSTOMER DATA:
- Conversion Rate: ${customerData.metrics.overallConversionRate}%
- Cart Abandonment Rate: ${customerData.metrics.cartAbandonmentRate}%
- Return Rate: ${customerData.metrics.returnRate}%
- Discount Sensitivity: ${JSON.stringify(customerData.metrics.discountSensitivity)}
- Top Return Reasons: ${JSON.stringify(customerData.metrics.returnReasons)}

INVENTORY DATA:
- Critical Stock Items: ${inventoryData.inventory.filter((i: any) => i.status === 'critical' || i.status === 'out_of_stock').length}
- Overstock Items: ${inventoryData.inventory.filter((i: any) => i.status === 'overstock').length}
- Demand Spikes: ${inventoryData.inventory.filter((i: any) => i.demandSpike).length} products

FEEDBACK DATA:
- Average Rating: ${feedbackData.metrics.averageRating}
- Top Issues: ${feedbackData.metrics.topIssues.join(', ')}
- Sentiment: ${JSON.stringify(feedbackData.metrics.sentimentDistribution)}

Generate 4 specific, actionable campaign ideas that address real business needs. Each campaign should:
1. Target a specific business problem or opportunity
2. Suggest the best channel (Email, Social Media, Website, In-Store, or All Channels)
3. Be creative and data-driven

Respond in JSON format:
[
  {
    "title": "Campaign title",
    "channel": "Email" or "Social Media" or "Website" or "In-Store" or "All Channels",
    "description": "Brief description of the campaign idea",
    "targetAudience": "Who this campaign targets",
    "keyMetrics": ["metric1", "metric2", "metric3"]
  }
]

Only respond with valid JSON array, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a marketing strategist. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const suggestions = JSON.parse(jsonMatch[0])
      return suggestions.map((s: any) => ({
        title: s.title,
        channel: s.channel || 'All Channels',
        description: s.description,
        targetAudience: s.targetAudience,
        keyMetrics: s.keyMetrics || []
      }))
    }
    
    return getFallbackCampaignSuggestions()
  } catch (error) {
    console.error('Error generating campaign suggestions:', error)
    return getFallbackCampaignSuggestions()
  }
}

function getFallbackCampaignSuggestions(): CampaignSuggestion[] {
  return [
    {
      title: "Reduce Cart Abandonment Campaign",
      channel: "Email",
      description: "Target customers who abandoned carts with personalized follow-up emails and incentives",
      targetAudience: "Cart abandoners",
      keyMetrics: ["Cart abandonment rate", "Email open rate", "Recovery conversions"]
    },
    {
      title: "Product Description Quality Fix",
      channel: "Website",
      description: "Address product description errors highlighted in customer feedback to reduce returns",
      targetAudience: "All website visitors",
      keyMetrics: ["Return rate", "Product page engagement", "Customer satisfaction"]
    },
    {
      title: "Clearance Sale for Overstock Items",
      channel: "Social Media",
      description: "Promote overstocked items through social media campaigns to free up inventory",
      targetAudience: "Price-sensitive customers",
      keyMetrics: ["Inventory turnover", "Revenue", "Social engagement"]
    },
    {
      title: "Re-engagement Campaign for Low Conversion",
      channel: "All Channels",
      description: "Multi-channel campaign to re-engage customers and improve overall conversion rates",
      targetAudience: "Low-engagement customers",
      keyMetrics: ["Conversion rate", "Customer retention", "Multi-channel engagement"]
    }
  ]
}

export async function generateCampaignFromInput(
  userInput: string
): Promise<CampaignContent> {
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()
  const feedbackData = getFeedbackData()

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.8,
  })

  const prompt = `You are a marketing content creator. Generate comprehensive campaign content based on the following user input:

USER INPUT:
${userInput}

BUSINESS CONTEXT:
- Conversion Rate: ${customerData.metrics.overallConversionRate}%
- Cart Abandonment: ${customerData.metrics.cartAbandonmentRate}%
- Return Rate: ${customerData.metrics.returnRate}%
- Average Customer Rating: ${feedbackData.metrics.averageRating}/5
- Top Feedback Issues: ${feedbackData.metrics.topIssues.join(', ')}

Generate complete campaign content including:
1. Campaign title
2. Campaign description
3. Recommended channels (Email, Social Media, Website, In-Store)
4. Relevant hashtags
5. Channel-specific content for each recommended channel
6. Target audience description
7. Key messages
8. Call-to-action

Respond in JSON format:
{
  "title": "Main campaign title",
  "description": "Campaign description",
  "channels": ["Email", "Social Media", "Website"],
  "hashtags": ["#hashtag1", "#hashtag2"],
  "content": {
    "email": "Email campaign content...",
    "socialMedia": "Social media post content...",
    "website": "Website banner/content...",
    "inStore": "In-store promotion content..."
  },
  "targetAudience": "Detailed target audience description",
  "keyMessages": ["Message 1", "Message 2", "Message 3"],
  "callToAction": "Primary call to action"
}

Only respond with valid JSON, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a marketing content creator. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    
    throw new Error('Failed to parse campaign content')
  } catch (error) {
    console.error('Error generating campaign content:', error)
    throw error
  }
}

export async function generateCampaignContent(
  campaignTitle: string,
  channel: string,
  description: string
): Promise<CampaignContent> {
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()
  const feedbackData = getFeedbackData()

  const llm = new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.8,
  })

  const prompt = `You are a marketing content creator. Generate comprehensive campaign content for the following campaign:

CAMPAIGN DETAILS:
- Title: ${campaignTitle}
- Channel: ${channel}
- Description: ${description}

BUSINESS CONTEXT:
- Conversion Rate: ${customerData.metrics.overallConversionRate}%
- Cart Abandonment: ${customerData.metrics.cartAbandonmentRate}%
- Return Rate: ${customerData.metrics.returnRate}%
- Average Customer Rating: ${feedbackData.metrics.averageRating}/5

Generate complete campaign content including:
1. Campaign title variations
2. Channel-specific content (Email, Social Media, Website, In-Store)
3. Relevant hashtags
4. Target audience description
5. Key messages
6. Call-to-action

Respond in JSON format:
{
  "title": "Main campaign title",
  "description": "Campaign description",
  "channels": ["Email", "Social Media", "Website"],
  "hashtags": ["#hashtag1", "#hashtag2"],
  "content": {
    "email": "Email campaign content...",
    "socialMedia": "Social media post content...",
    "website": "Website banner/content...",
    "inStore": "In-store promotion content..."
  },
  "targetAudience": "Detailed target audience description",
  "keyMessages": ["Message 1", "Message 2", "Message 3"],
  "callToAction": "Primary call to action"
}

Only respond with valid JSON, no additional text.`

  try {
    const messages = [
      new SystemMessage("You are a marketing content creator. Always respond with valid JSON only."),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    const content = typeof response.content === 'string' ? response.content : response.content.toString()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    
    throw new Error('Failed to parse campaign content')
  } catch (error) {
    console.error('Error generating campaign content:', error)
    throw error
  }
}





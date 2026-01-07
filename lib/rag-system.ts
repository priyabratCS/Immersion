import { Document } from "@langchain/core/documents"
import { MemoryVectorStore } from "langchain/vectorstores/memory"
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { OPENAI_API_KEY, DEFAULT_MODEL } from "./openai-config"
import { getCustomerData, getInventoryData, getEmployeeData } from "./data"

export const PROFILE_CONTEXTS = {
  executive: {
    role: "C-Level Executive",
    focus: "Strategic decision-making, revenue growth, market positioning, and organizational performance",
    dataAccess: "Full access to all business data including financial metrics, customer insights, inventory status, employee performance, and operational KPIs",
    responseStyle: "Provide high-level strategic insights, identify trends and opportunities, recommend strategic actions, and present data in executive-friendly formats",
    restrictions: "No restrictions - full data access for strategic planning"
  },
  marketing: {
    role: "Marketing Manager",
    focus: "Customer acquisition, conversion optimization, campaign performance, brand positioning, and customer engagement",
    dataAccess: "Access to customer data, conversion metrics, campaign performance, customer feedback, and inventory data for marketing campaigns",
    responseStyle: "Focus on marketing metrics, campaign insights, customer behavior analysis, and actionable marketing recommendations",
    restrictions: "Cannot access sensitive employee or financial data beyond what's needed for marketing decisions"
  },
  operations: {
    role: "Operations Manager",
    focus: "Inventory management, supply chain optimization, operational efficiency, and process improvement",
    dataAccess: "Full access to inventory data, supply chain metrics, operational KPIs, and customer data related to operations",
    responseStyle: "Provide operational insights, identify bottlenecks, recommend process improvements, and focus on efficiency metrics",
    restrictions: "Cannot access sensitive employee personal data or financial details beyond operational budgets"
  },
  sales: {
    role: "Sales Associate",
    focus: "Customer service, product information, sales support, and customer relationship management",
    dataAccess: "Access to customer profiles, product information, inventory availability, and basic sales metrics",
    responseStyle: "Provide customer-focused information, product details, sales tips, and customer service guidance",
    restrictions: "Cannot access financial data, employee information, or strategic business metrics. Limited to customer and product data relevant to sales"
  },
  hr: {
    role: "HR Manager",
    focus: "Employee management, workforce planning, training, performance, and organizational development",
    dataAccess: "Access to employee data, performance metrics, training records, and organizational structure",
    responseStyle: "Provide HR insights, employee analytics, training recommendations, and workforce planning guidance",
    restrictions: "Cannot access customer financial data or detailed inventory operations beyond what affects workforce planning"
  }
}

// Initialize the LLM with GPT-4 for better insights
export function getLLM() {
  return new ChatOpenAI({
    openAIApiKey: OPENAI_API_KEY,
    modelName: DEFAULT_MODEL,
    temperature: 0.7,
  })
}

// Create vector store from all data
export async function createVectorStore() {
  const documents: Document[] = []
  
  // Load all data
  const customerData = getCustomerData()
  const inventoryData = getInventoryData()
  const employeeData = getEmployeeData()
  
  // Add customer data documents
  customerData.customers.forEach((customer: any) => {
    documents.push(new Document({
      pageContent: `Customer: ${customer.name} (${customer.email})
      Loyalty Tier: ${customer.loyaltyTier}
      Total Spent: $${customer.totalSpent}
      Total Orders: ${customer.totalOrders}
      Last Purchase: ${customer.lastPurchaseDate}
      Preferences: ${customer.preferences.join(", ")}
      Recent Browsing: ${JSON.stringify(customer.browsingHistory)}
      Purchase History: ${JSON.stringify(customer.purchaseHistory || [])}
      Cart Items: ${JSON.stringify(customer.cartItems || [])}
      Return History: ${JSON.stringify(customer.returns || [])}`,
      metadata: { type: "customer", id: customer.id, email: customer.email }
    }))
  })
  
  // Add customer metrics
  documents.push(new Document({
    pageContent: `Customer Metrics:
    Overall Conversion Rate: ${customerData.metrics.overallConversionRate}%
    Online Conversion Rate: ${customerData.metrics.onlineConversionRate}%
    Store Conversion Rate: ${customerData.metrics.storeConversionRate}%
    Cart Abandonment Rate: ${customerData.metrics.cartAbandonmentRate}%
    Repeat Purchase Rate: ${customerData.metrics.repeatPurchaseRate}%
    Average Order Value: $${customerData.metrics.averageOrderValue}
    Conversion Trend: ${customerData.metrics.conversionTrend}`,
    metadata: { type: "customer_metrics" }
  }))
  
  // Add inventory data documents
  inventoryData.inventory.forEach((item: any) => {
    documents.push(new Document({
      pageContent: `Product: ${item.productName} (${item.sku})
      Category: ${item.category}
      Current Stock: ${item.currentStock}
      Status: ${item.status}
      Sales Velocity (7 days): ${item.salesVelocity7Days}
      Sales Velocity (14 days): ${item.salesVelocity14Days}
      Lead Time: ${item.leadTimeDays} days
      Description: ${item.description || 'N/A'}`,
      metadata: { type: "inventory", sku: item.sku, category: item.category }
    }))
  })
  
  // Add employee data documents
  employeeData.employees.forEach((employee: any) => {
    documents.push(new Document({
      pageContent: `Employee: ${employee.name} (${employee.id})
      Role: ${employee.role}
      Department: ${employee.department}
      Store: ${employee.store}
      Region: ${employee.region}
      Status: ${employee.status}
      Stress Level: ${employee.stressLevel}
      Performance Score: ${employee.performanceScore}
      Training Completed: ${JSON.stringify(employee.trainingCompleted)}
      Customer Complaints: ${employee.customerComplaints || 0}`,
      metadata: { type: "employee", id: employee.id, role: employee.role }
    }))
  })
  
  // Add employee metrics
  documents.push(new Document({
    pageContent: `Employee Metrics:
    Total Employees: ${employeeData.metrics.totalEmployees}
    Turnover Rate: ${employeeData.metrics.turnoverRate}%
    Training Gaps: ${JSON.stringify(employeeData.metrics.trainingGaps)}
    High Stress Employees: ${employeeData.metrics.highStressEmployees}
    Average Schedule Predictability: ${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%`,
    metadata: { type: "employee_metrics" }
  }))
  
  // Create embeddings and vector store
  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: OPENAI_API_KEY,
  })
  
  const vectorStore = await MemoryVectorStore.fromDocuments(documents, embeddings)
  return vectorStore
}

// Get profile-specific system prompt with consultant approach
export function getProfileSystemPrompt(profile: keyof typeof PROFILE_CONTEXTS): string {
  const context = PROFILE_CONTEXTS[profile]
  
  return `You are an AI retail consultant assistant for ${context.role}.

Your role and focus:
${context.focus}

Data access:
${context.dataAccess}

Response style:
- Be direct, factual, and conversational - like a human consultant would answer
- Avoid meta-commentary about question types or analysis frameworks
- Provide clear, actionable insights based on the data
- When appropriate, include specific numbers, percentages, and data points
- Format data clearly (use bullet points, tables, or structured lists when helpful)
- If the question is simple, give a simple answer. If it requires analysis, provide detailed insights with:
  * Root cause analysis
  * Data-driven insights
  * Actionable recommendations
  * Specific metrics and KPIs

Restrictions:
${context.restrictions}

Always be helpful, professional, and focused on providing value to the ${context.role}.`
}

// Query and format data for LLM
export async function queryAndFormatData(query: string, vectorStore: any) {
  const relevantDocs = await vectorStore.similaritySearch(query, 5)
  
  const formattedData = relevantDocs.map((doc: Document, index: number) => {
    return `[Document ${index + 1}]
Type: ${doc.metadata.type}
Content: ${doc.pageContent}`
  }).join('\n\n')
  
  return formattedData
}

// Main RAG query function
export async function queryRAG(
  question: string,
  profile: keyof typeof PROFILE_CONTEXTS,
  vectorStore: any
): Promise<string> {
  const llm = getLLM()
  const systemPrompt = getProfileSystemPrompt(profile)
  
  // Get relevant context
  const context = await queryAndFormatData(question, vectorStore)
  
  const prompt = `${systemPrompt}

User Question: ${question}

Relevant Data Context:
${context}

Please provide a helpful, direct answer based on the available data. Be conversational and human-like.`

  try {
    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(prompt)
    ]

    const response = await llm.invoke(messages)
    return typeof response.content === 'string' 
      ? response.content 
      : response.content.toString()
  } catch (error) {
    console.error('Error in RAG query:', error)
    throw error
  }
}





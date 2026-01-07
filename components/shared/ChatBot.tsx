'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2 } from 'lucide-react'
import { getLLM, createVectorStore, getProfileSystemPrompt, PROFILE_CONTEXTS, queryAndFormatData } from '@/lib/rag-system'
import { SystemMessage, HumanMessage } from '@langchain/core/messages'
import ReactMarkdown from 'react-markdown'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ChatBotProps {
  profile: 'executive' | 'marketing' | 'operations' | 'sales' | 'hr'
  externalOpen?: boolean
  onExternalOpenChange?: (open: boolean) => void
}

export default function ChatBot({ profile, externalOpen, onExternalOpenChange }: ChatBotProps) {
  const [isOpen, setIsOpen] = useState(false)
  
  // Sync with external control
  useEffect(() => {
    if (externalOpen !== undefined) {
      setIsOpen(externalOpen)
    }
  }, [externalOpen])
  
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (onExternalOpenChange) {
      onExternalOpenChange(open)
    }
  }
  
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `👋 Hello! I'm your AI retail consultant assistant for ${PROFILE_CONTEXTS[profile].role}. How can I help you today?`
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [vectorStore, setVectorStore] = useState<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initialize vector store when component mounts
  useEffect(() => {
    const initVectorStore = async () => {
      try {
        const store = await createVectorStore()
        setVectorStore(store)
      } catch (error) {
        console.error('Error initializing vector store:', error)
      }
    }
    initVectorStore()
  }, [])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  const handleSend = async () => {
    if (!input.trim() || isLoading || !vectorStore) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      const llm = getLLM()
      const systemPrompt = getProfileSystemPrompt(profile)
      
      // Get relevant context
      const context = await queryAndFormatData(userMessage, vectorStore)
      
      const prompt = `${systemPrompt}

User Question: ${userMessage}

Relevant Data Context:
${context}

Please provide a helpful, direct answer based on the available data. Be conversational and human-like.`

      const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(prompt)
      ]

      const response = await llm.invoke(messages)
      const content = typeof response.content === 'string' 
        ? response.content 
        : response.content.toString()

      setMessages(prev => [...prev, { role: 'assistant', content }])
    } catch (error) {
      console.error('Error getting AI response:', error)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => handleOpenChange(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 z-40"
        aria-label="Open AI Assistant"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-t-2xl flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">AI Assistant</h2>
                <p className="text-sm text-blue-100">{PROFILE_CONTEXTS[profile].role}</p>
              </div>
              <button
                onClick={() => handleOpenChange(false)}
                className="text-white hover:text-gray-200 transition-colors"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    {message.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <Loader2 className="w-5 h-5 animate-spin text-gray-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t p-4">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  placeholder="Ask me anything..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading || !vectorStore}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim() || !vectorStore}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}


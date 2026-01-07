'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import CampaignContentModal from '@/components/shared/CampaignContentModal'
import CreateCampaignModal from '@/components/shared/CreateCampaignModal'
import ChatBot from '@/components/shared/ChatBot'
import {
  ShoppingCart,
  TrendingDown,
  Users,
  Package,
  AlertCircle,
  Sparkles,
  Mail,
  Share2,
  Globe,
  Store,
  Loader2
} from 'lucide-react'
import { getCustomerData, getInventoryData, getFeedbackData } from '@/lib/data'
import { generateCampaignSuggestions, CampaignSuggestion, generateCampaignFromInput, CampaignContent } from '@/lib/campaign-generator'
import { generateMarketingAlerts, MarketingAlert } from '@/lib/marketing-alerts-generator'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from 'recharts'

export default function MarketingDashboard() {
  const [customerData, setCustomerData] = useState<any>(null)
  const [inventoryData, setInventoryData] = useState<any>(null)
  const [feedbackData, setFeedbackData] = useState<any>(null)
  const [campaignSuggestions, setCampaignSuggestions] = useState<CampaignSuggestion[]>([])
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignSuggestion | null>(null)
  const [isCampaignContentModalOpen, setIsCampaignContentModalOpen] = useState(false)
  const [marketingAlerts, setMarketingAlerts] = useState<MarketingAlert[]>([])
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false)
  const [campaignInput, setCampaignInput] = useState('')
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false)
  const [generatedCampaignContent, setGeneratedCampaignContent] = useState<CampaignContent | null>(null)
  const [isCreateCampaignModalOpen, setIsCreateCampaignModalOpen] = useState(false)
  const [savedCampaigns, setSavedCampaigns] = useState<any[]>([])
  const [isChatBotOpen, setIsChatBotOpen] = useState(false)

  useEffect(() => {
    setCustomerData(getCustomerData())
    setInventoryData(getInventoryData())
    setFeedbackData(getFeedbackData())
    loadCampaignSuggestions()
    loadMarketingAlerts()
    loadSavedCampaigns()
  }, [])

  const loadCampaignSuggestions = async () => {
    setIsLoadingSuggestions(true)
    try {
      const suggestions = await generateCampaignSuggestions()
      setCampaignSuggestions(suggestions)
    } catch (error) {
      console.error('Error loading campaign suggestions:', error)
    } finally {
      setIsLoadingSuggestions(false)
    }
  }

  const loadMarketingAlerts = async () => {
    setIsLoadingAlerts(true)
    try {
      const alerts = await generateMarketingAlerts()
      setMarketingAlerts(alerts)
    } catch (error) {
      console.error('Error loading marketing alerts:', error)
    } finally {
      setIsLoadingAlerts(false)
    }
  }

  const loadSavedCampaigns = async () => {
    try {
      const response = await fetch('/api/campaigns/save')
      if (response.ok) {
        const data = await response.json()
        setSavedCampaigns(data.campaigns || [])
      }
    } catch (error) {
      console.error('Error loading saved campaigns:', error)
    }
  }

  const handleGenerateCampaign = async () => {
    if (!campaignInput.trim()) return

    setIsCreatingCampaign(true)
    try {
      const content = await generateCampaignFromInput(campaignInput)
      setGeneratedCampaignContent(content)
      setIsCreateCampaignModalOpen(true)
    } catch (error) {
      console.error('Error generating campaign:', error)
    } finally {
      setIsCreatingCampaign(false)
    }
  }

  const handleSaveCampaign = async () => {
    if (!generatedCampaignContent) return

    try {
      const response = await fetch('/api/campaigns/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...generatedCampaignContent,
          createdAt: new Date().toISOString(),
          input: campaignInput
        }),
      })

      if (response.ok) {
        setCampaignInput('')
        setIsCreateCampaignModalOpen(false)
        setGeneratedCampaignContent(null)
        await loadSavedCampaigns()
      }
    } catch (error) {
      console.error('Error saving campaign:', error)
    }
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'Email':
        return <Mail className="w-6 h-6" />
      case 'Social Media':
        return <Share2 className="w-6 h-6" />
      case 'Website':
        return <Globe className="w-6 h-6" />
      case 'In-Store':
        return <Store className="w-6 h-6" />
      default:
        return <Sparkles className="w-6 h-6" />
    }
  }

  if (!customerData || !inventoryData || !feedbackData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  // Process feedback sentiment data
  const feedbackSentimentData = [
    { name: 'Positive', value: feedbackData.metrics.sentimentDistribution.positive, color: '#10b981' },
    { name: 'Negative', value: feedbackData.metrics.sentimentDistribution.negative, color: '#ef4444' },
    { name: 'Neutral', value: feedbackData.metrics.sentimentDistribution.neutral, color: '#f59e0b' }
  ]

  // Campaign conversion rates data from real JSON data
  const campaignConversionData = customerData.metrics.campaigns 
    ? Object.entries(customerData.metrics.campaigns)
        .map(([name, rate]: [string, any]) => ({
          name: name.length > 20 ? name.substring(0, 20) + '...' : name,
          fullName: name,
          rate: typeof rate === 'number' ? rate : parseFloat(rate) || 0
        }))
        .sort((a, b) => b.rate - a.rate) // Sort by rate descending
    : []

  const SENTIMENT_COLORS = ['#10b981', '#ef4444', '#f59e0b']
  const CAMPAIGN_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  // Count open campaigns (saved campaigns)
  const openCampaignsCount = savedCampaigns.length

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Marketing Manager Dashboard</h1>
        <p className="text-gray-600">Conversion optimization and customer engagement</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Cart Abandonment Rate"
          value={`${customerData.metrics.cartAbandonmentRate}%`}
          change="+2.3%"
          trend="down"
          icon={ShoppingCart}
          iconColor="text-red-600"
        />
        <KPICard
          title="Browsing vs Buying Gap"
          value={`${customerData.metrics.browsingVsBuyingGap}%`}
          change="+1.2%"
          trend="down"
          icon={TrendingDown}
          iconColor="text-orange-600"
        />
        <KPICard
          title="Return Rate"
          value={`${customerData.metrics.returnRate}%`}
          change="+0.8%"
          trend="down"
          icon={AlertCircle}
          iconColor="text-red-600"
        />
        <KPICard
          title="Open Campaigns"
          value={openCampaignsCount}
          icon={Sparkles}
          iconColor="text-blue-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Customer Feedback Sentiment */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Feedback Sentiment</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={feedbackSentimentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {feedbackSentimentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Campaign Conversion Rates - Horizontal Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Conversion Rates</h3>
          {campaignConversionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart 
                data={campaignConversionData} 
                layout="vertical"
                margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 'dataMax + 1']} />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  width={90}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip 
                  formatter={(value: any) => [`${value}%`, 'Conversion Rate']}
                  labelFormatter={(label: any) => {
                    const fullName = campaignConversionData.find(d => d.name === label)?.fullName || label
                    return fullName
                  }}
                />
                <Bar 
                  dataKey="rate" 
                  radius={[0, 8, 8, 0]}
                >
                  {campaignConversionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CAMPAIGN_COLORS[index % CAMPAIGN_COLORS.length]} />
                  ))}
                  <LabelList 
                    dataKey="rate" 
                    position="right" 
                    formatter={(value: any) => `${value}%`}
                    style={{ fill: '#374151', fontSize: '12px', fontWeight: 500 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              <p>No campaign data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Marketing Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Marketing Alerts</h2>
        {isLoadingAlerts ? (
          <div className="text-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading alerts...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketingAlerts.map((alert, index) => (
              <AlertCard key={index} {...alert} />
            ))}
          </div>
        )}
      </div>

      {/* Create Campaign */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Create Campaign</h2>
        <div className="flex gap-4">
          <input
            type="text"
            value={campaignInput}
            onChange={(e) => setCampaignInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleGenerateCampaign()
              }
            }}
            placeholder="Enter campaign idea or description..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleGenerateCampaign}
            disabled={!campaignInput.trim() || isCreatingCampaign}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isCreatingCampaign ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate
              </>
            )}
          </button>
        </div>
      </div>

      {/* Campaign Suggestions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Campaign Suggestions</h2>
        {isLoadingSuggestions ? (
          <div className="text-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading campaign suggestions...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campaignSuggestions.map((campaign, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-lg border-2 border-blue-200 p-8 hover:shadow-xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white shadow-md">
                    {getChannelIcon(campaign.channel)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{campaign.title}</h3>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {campaign.channel}
                      </span>
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-4">{campaign.description}</p>
                    {campaign.targetAudience && (
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Target Audience</p>
                        <p className="text-sm text-gray-700">{campaign.targetAudience}</p>
                      </div>
                    )}
                  </div>
                </div>
                {campaign.keyMetrics && campaign.keyMetrics.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {campaign.keyMetrics.slice(0, 3).map((metric, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium"
                      >
                        {metric}
                      </span>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => {
                    setSelectedCampaign(campaign)
                    setIsCampaignContentModalOpen(true)
                  }}
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-md hover:shadow-lg font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate Campaign Content
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Previously Generated Campaigns */}
      {savedCampaigns.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Previously Generated Campaigns</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedCampaigns.map((campaign, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <h3 className="font-semibold text-gray-900 mb-2">{campaign.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{campaign.description}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {campaign.channels?.map((ch: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  Created: {new Date(campaign.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ChatBot */}
      <ChatBot 
        profile="marketing" 
        externalOpen={isChatBotOpen}
        onExternalOpenChange={setIsChatBotOpen}
      />

      {/* Campaign Content Modal */}
      {selectedCampaign && (
        <CampaignContentModal
          isOpen={isCampaignContentModalOpen}
          onClose={() => {
            setIsCampaignContentModalOpen(false)
            setSelectedCampaign(null)
          }}
          campaignTitle={selectedCampaign.title}
          channel={selectedCampaign.channel}
          description={selectedCampaign.description}
        />
      )}

      {/* Create Campaign Modal */}
      {generatedCampaignContent && (
        <CreateCampaignModal
          isOpen={isCreateCampaignModalOpen}
          onClose={() => {
            setIsCreateCampaignModalOpen(false)
            setGeneratedCampaignContent(null)
            setCampaignInput('')
          }}
          content={generatedCampaignContent}
          onSave={handleSaveCampaign}
        />
      )}
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import {
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  DollarSign,
  AlertTriangle,
  Loader2,
  MessageCircle,
  Sparkles
} from 'lucide-react'
import { getCustomerData, getInventoryData, getEmployeeData } from '@/lib/data'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import ChatBot from '@/components/shared/ChatBot'

interface Alert {
  type: 'critical' | 'warning'
  title: string
  message: string
}

interface ActionItem {
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  owner: string
  estimatedImpact: string
}

export default function ExecutiveDashboard() {
  const [customerData, setCustomerData] = useState<any>(null)
  const [inventoryData, setInventoryData] = useState<any>(null)
  const [employeeData, setEmployeeData] = useState<any>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [actionItems, setActionItems] = useState<ActionItem[]>([])
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false)
  const [isLoadingActionItems, setIsLoadingActionItems] = useState(false)
  const [isChatBotOpen, setIsChatBotOpen] = useState(false)

  useEffect(() => {
    setCustomerData(getCustomerData())
    setInventoryData(getInventoryData())
    setEmployeeData(getEmployeeData())
    loadAlerts()
    loadActionItems()
  }, [])

  const loadAlerts = async () => {
    setIsLoadingAlerts(true)
    try {
      const response = await fetch('/api/executive/generate-alerts', {
        method: 'POST'
      })
      if (response.ok) {
        const data = await response.json()
        setAlerts(data.alerts)
      }
    } catch (error) {
      console.error('Error loading alerts:', error)
    } finally {
      setIsLoadingAlerts(false)
    }
  }

  const loadActionItems = async () => {
    setIsLoadingActionItems(true)
    try {
      const response = await fetch('/api/executive/generate-action-items', {
        method: 'POST'
      })
      if (response.ok) {
        const data = await response.json()
        setActionItems(data.actionItems)
      }
    } catch (error) {
      console.error('Error loading action items:', error)
    } finally {
      setIsLoadingActionItems(false)
    }
  }

  if (!customerData || !inventoryData || !employeeData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const conversionChange = customerData.metrics.conversionTrend === 'down' 
    ? `-${((customerData.metrics.previousWeekConversionRate - customerData.metrics.overallConversionRate) / customerData.metrics.previousWeekConversionRate * 100).toFixed(1)}%`
    : `+${((customerData.metrics.overallConversionRate - customerData.metrics.previousWeekConversionRate) / customerData.metrics.previousWeekConversionRate * 100).toFixed(1)}%`

  const turnoverChange = employeeData.metrics.turnoverTrend === 'up'
    ? `+${(employeeData.metrics.turnoverRate - employeeData.metrics.previousQuarterTurnoverRate).toFixed(1)}%`
    : `-${(employeeData.metrics.previousQuarterTurnoverRate - employeeData.metrics.turnoverRate).toFixed(1)}%`

  const conversionTrendData = [
    { week: 'Week 1', rate: 3.8 },
    { week: 'Week 2', rate: 3.6 },
    { week: 'Week 3', rate: 3.4 },
    { week: 'Week 4', rate: 3.2 }
  ]

  const loyaltyData = [
    { month: 'Oct', rate: 38.5 },
    { month: 'Nov', rate: 40.2 },
    { month: 'Dec', rate: 41.8 },
    { month: 'Jan', rate: 42.3 }
  ]

  // Alerts and action items are now loaded via API

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">C-Level Executive Dashboard</h1>
        <p className="text-gray-600">Strategic visibility and risk management</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <KPICard
          title="Overall Conversion Rate"
          value={`${customerData.metrics.overallConversionRate}%`}
          change={conversionChange}
          trend={customerData.metrics.conversionTrend === 'down' ? 'down' : 'up'}
          icon={TrendingDown}
          iconColor="text-red-600"
        />
        <KPICard
          title="Repeat Purchase Rate"
          value={`${customerData.metrics.repeatPurchaseRate}%`}
          change="+3.8%"
          trend="up"
          icon={TrendingUp}
          iconColor="text-green-600"
        />
        <KPICard
          title="Inventory Health"
          value={`${inventoryData.metrics.inventoryHealthScore}/100`}
          change="-5 points"
          trend="down"
          icon={Package}
          iconColor="text-orange-600"
        />
        <KPICard
          title="Employee Turnover"
          value={`${employeeData.metrics.turnoverRate}%`}
          change={turnoverChange}
          trend={employeeData.metrics.turnoverTrend === 'up' ? 'down' : 'up'}
          icon={Users}
          iconColor="text-purple-600"
        />
        <KPICard
          title="Revenue at Risk"
          value={`$${(inventoryData.metrics.revenueAtRiskStockouts + inventoryData.metrics.revenueAtRiskReturns).toLocaleString()}`}
          icon={DollarSign}
          iconColor="text-red-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={conversionTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="rate" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Loyalty Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={loyaltyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="rate" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Critical Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          Critical Alerts
        </h2>
        {isLoadingAlerts ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">Analyzing business data...</p>
            <p className="text-sm text-gray-500 mt-1">Generating critical insights using AI</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((alert, index) => (
              <AlertCard key={index} {...alert} />
            ))}
          </div>
        )}
      </div>

      {/* Action Items */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Recommended Action Items</h2>
        {isLoadingActionItems ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">Generating action items...</p>
            <p className="text-sm text-gray-500 mt-1">Creating strategic recommendations using AI</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {actionItems.map((item, index) => (
              <div key={index} className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      item.priority === 'high' ? 'bg-red-100 text-red-800' :
                      item.priority === 'medium' ? 'bg-amber-100 text-amber-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)} Priority
                    </span>
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-700 mb-4 leading-relaxed">{item.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase">Owner:</span>
                    <span className="text-sm font-medium text-gray-900">{item.owner}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase">Impact:</span>
                    <span className="text-sm font-medium text-green-700">{item.estimatedImpact}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Assistance Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-200 p-8 mb-8">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Need More Insights or Assistance?</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            AI is here to help! Get instant answers to your strategic questions, analyze business trends, 
            and get actionable recommendations powered by your data.
          </p>
          <button
            onClick={() => setIsChatBotOpen(true)}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-all shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto"
          >
            <Sparkles className="w-5 h-5" />
            Open AI Assistant
          </button>
        </div>
      </div>

      {/* ChatBot */}
      <ChatBot 
        profile="executive" 
        externalOpen={isChatBotOpen}
        onExternalOpenChange={setIsChatBotOpen}
      />
    </div>
  )
}


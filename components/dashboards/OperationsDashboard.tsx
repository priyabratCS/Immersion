'use client'

import { useEffect, useState } from 'react'
import AlertCard from '@/components/shared/AlertCard'
import ProductEditModal from '@/components/shared/ProductEditModal'
import InventoryStatusModal from '@/components/shared/InventoryStatusModal'
import ChatBot from '@/components/shared/ChatBot'
import {
  Package,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  MessageCircle,
  Sparkles
} from 'lucide-react'
import { getInventoryData, getCustomerData } from '@/lib/data'
import { checkProductDescriptionMismatch, ProductMismatch } from '@/lib/product-description-checker'
import { generateOperationsAlerts, OperationAlert } from '@/lib/operations-alerts-generator'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

export default function OperationsDashboard() {
  const [inventoryData, setInventoryData] = useState<any>(null)
  const [customerData, setCustomerData] = useState<any>(null)
  const [productMismatches, setProductMismatches] = useState<ProductMismatch[]>([])
  const [isCheckingProducts, setIsCheckingProducts] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedStatusCategory, setSelectedStatusCategory] = useState<string | null>(null)
  const [selectedStatusItems, setSelectedStatusItems] = useState<any[]>([])
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [operationsAlerts, setOperationsAlerts] = useState<OperationAlert[]>([])
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false)
  const [isChatBotOpen, setIsChatBotOpen] = useState(false)

  useEffect(() => {
    const data = getInventoryData()
    const customer = getCustomerData()
    setInventoryData(data)
    setCustomerData(customer)
    loadOperationsAlerts()
  }, [])

  // Check product descriptions when inventory data is loaded
  useEffect(() => {
    if (inventoryData && Array.isArray(inventoryData.inventory)) {
      checkProductDescriptions()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inventoryData])

  const checkProductDescriptions = async () => {
    if (!inventoryData || !Array.isArray(inventoryData.inventory)) {
      return
    }
    
    setIsCheckingProducts(true)
    const mismatches: ProductMismatch[] = []
    
    // Check all products using LLM
    for (const product of inventoryData.inventory) {
      const result = await checkProductDescriptionMismatch(
        product.productName,
        product.description
      )
      
      // Only add to mismatches if there's an issue (not 'ok')
      if (result.issue !== 'ok') {
        mismatches.push({
          sku: product.sku,
          productName: product.productName,
          issue: result.issue as 'mismatched' | 'unclear' | 'missing',
          reason: result.reason
        })
      }
    }
    
    setProductMismatches(mismatches)
    setIsCheckingProducts(false)
  }

  const loadOperationsAlerts = async () => {
    setIsLoadingAlerts(true)
    try {
      const alerts = await generateOperationsAlerts()
      setOperationsAlerts(alerts)
    } catch (error) {
      console.error('Error loading operations alerts:', error)
    } finally {
      setIsLoadingAlerts(false)
    }
  }

  const handleSaveProduct = async (sku: string, productName: string, description: string) => {
    try {
      const response = await fetch('/api/inventory/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sku,
          productName,
          description: description.trim()
        }),
      })

      if (response.ok) {
        const result = await response.json()
        // Update local state
        const updatedInventory = inventoryData.inventory.map((item: any) =>
          item.sku === sku ? result.product : item
        )
        setInventoryData({ ...inventoryData, inventory: updatedInventory })
        
        // Refresh product descriptions check
        await checkProductDescriptions()
      }
    } catch (error) {
      console.error('Error saving product:', error)
    }
  }

  const handleProductClick = (product: ProductMismatch) => {
    const fullProduct = inventoryData.inventory.find((item: any) => item.sku === product.sku)
    if (fullProduct) {
      setSelectedProduct({
        ...fullProduct,
        description: fullProduct.description || ''
      })
      setIsEditModalOpen(true)
    }
  }

  const handleStatusClick = (category: string) => {
    if (!inventoryData) return
    
    let items: any[] = []
    let color = ''
    let icon = <Package className="w-6 h-6" />
    
    switch (category) {
      case 'Healthy':
        items = inventoryData.inventory.filter((i: any) => i.status === 'healthy')
        color = 'bg-green-600'
        icon = <CheckCircle2 className="w-6 h-6" />
        break
      case 'Low Stock':
        items = inventoryData.inventory.filter((i: any) => i.status === 'low_stock')
        color = 'bg-orange-600'
        icon = <AlertTriangle className="w-6 h-6" />
        break
      case 'Critical':
        items = inventoryData.inventory.filter((i: any) => 
          i.status === 'critical' || i.status === 'out_of_stock'
        )
        color = 'bg-red-600'
        icon = <AlertTriangle className="w-6 h-6" />
        break
      case 'Overstock':
        items = inventoryData.inventory.filter((i: any) => i.status === 'overstock')
        color = 'bg-blue-600'
        icon = <TrendingUp className="w-6 h-6" />
        break
      case 'Stale Data':
        items = inventoryData.inventory.filter((i: any) => i.dataFreshnessHours > 24)
        color = 'bg-yellow-600'
        icon = <AlertTriangle className="w-6 h-6" />
        break
    }
    
    setSelectedStatusCategory(category)
    setSelectedStatusItems(items)
    setIsStatusModalOpen(true)
  }

  if (!inventoryData || !customerData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const healthyItems = inventoryData.inventory.filter((i: any) => i.status === 'healthy')
  const lowStockItems = inventoryData.inventory.filter((i: any) => i.status === 'low_stock')
  const criticalItems = inventoryData.inventory.filter((i: any) => 
    i.status === 'critical' || i.status === 'out_of_stock'
  )
  const overstockItems = inventoryData.inventory.filter((i: any) => i.status === 'overstock')
  const staleDataItems = inventoryData.inventory.filter((i: any) => i.dataFreshnessHours > 24)

  const inventoryStatusData = [
    { name: 'Healthy', value: healthyItems.length, color: '#10b981', items: healthyItems },
    { name: 'Low Stock', value: lowStockItems.length, color: '#f59e0b', items: lowStockItems },
    { name: 'Critical', value: criticalItems.length, color: '#ef4444', items: criticalItems },
    { name: 'Overstock', value: overstockItems.length, color: '#3b82f6', items: overstockItems },
    { name: 'Stale Data', value: staleDataItems.length, color: '#eab308', items: staleDataItems }
  ]

  const totalItems = inventoryData.inventory.length

  // Calculate demand spikes with real data - based on sales velocity comparison
  const demandSpikeItems = inventoryData.inventory
    .filter((item: any) => {
      // Only include items with valid sales velocity data
      if (!item.salesVelocity7Days || !item.salesVelocity14Days) return false
      // Calculate average weekly velocity from 14-day data
      const avg14Days = item.salesVelocity14Days / 2
      // Include items where 7-day velocity is higher than 14-day average (showing growth)
      return item.salesVelocity7Days > avg14Days && avg14Days > 0
    })
    .map((item: any) => {
      // Calculate percentage change: (7-day velocity - average 14-day velocity) / average 14-day velocity * 100
      const avg14Days = item.salesVelocity14Days / 2 // Average weekly velocity from 14-day data
      const percentageChange = avg14Days > 0 
        ? ((item.salesVelocity7Days - avg14Days) / avg14Days) * 100 
        : 0
      return {
        ...item,
        percentageChange: percentageChange.toFixed(1)
      }
    })
    .sort((a: any, b: any) => parseFloat(b.percentageChange) - parseFloat(a.percentageChange))

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#eab308']

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Operations Manager Dashboard</h1>
        <p className="text-gray-600">Inventory and supply chain management</p>
      </div>

      {/* Inventory Status Distribution and Demand Spikes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Inventory Status Distribution - Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Inventory Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={inventoryStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                onClick={(data) => handleStatusClick(data.name)}
                style={{ cursor: 'pointer' }}
              >
                {inventoryStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend 
                formatter={(value, entry: any) => (
                  <span style={{ color: entry.color, fontSize: '12px' }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Demand Spikes */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Demand Spikes</h2>
          <div className="space-y-3">
            {demandSpikeItems.length > 0 ? (
              demandSpikeItems.map((item: any) => (
                <div key={item.sku} className="border-l-4 border-red-500 pl-4 py-3 bg-red-50 rounded-r">
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">
                    Sales velocity: {item.salesVelocity7Days} units/week
                    {item.percentageChange && parseFloat(item.percentageChange) !== 0 && (
                      <span className={`ml-2 font-medium ${
                        parseFloat(item.percentageChange) > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        (↑ {Math.abs(parseFloat(item.percentageChange)).toFixed(1)}%)
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-red-600 font-medium mt-1">
                    Stock: {item.currentStock} units
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No significant demand spikes detected</p>
            )}
          </div>
        </div>
      </div>

      {/* Operations Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Operations Alerts</h2>
        {isLoadingAlerts ? (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading alerts...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {operationsAlerts.map((alert, index) => (
              <AlertCard 
                key={index} 
                type={alert.type}
                title={alert.title}
                message={alert.message}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Description Quality */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Product Description Quality</h2>
          <button
            onClick={checkProductDescriptions}
            disabled={isCheckingProducts}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isCheckingProducts ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Re-check
              </>
            )}
          </button>
        </div>
        
        {productMismatches.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">SKU</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Product Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Issue</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Reason</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {productMismatches.map((product) => (
                  <tr 
                    key={product.sku} 
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleProductClick(product)}
                  >
                    <td className="py-3 px-4 text-sm font-mono text-gray-900">{product.sku}</td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{product.productName}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.issue === 'mismatched' ? 'bg-red-100 text-red-800' :
                        product.issue === 'unclear' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {product.issue.charAt(0).toUpperCase() + product.issue.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{product.reason}</td>
                    <td className="py-3 px-4 text-sm text-blue-600 font-medium">Click to edit</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-2" />
            <p className="text-gray-600">All product descriptions are clear and accurate!</p>
          </div>
        )}
      </div>

      {/* AI Assistance Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-200 p-8 mb-8">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Need More Insights or Assistance?</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            AI is here to help! Get instant answers to your operations questions, analyze inventory trends, 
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
        profile="operations" 
        externalOpen={isChatBotOpen}
        onExternalOpenChange={setIsChatBotOpen}
      />

      {/* Product Edit Modal */}
      {selectedProduct && (
        <ProductEditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedProduct(null)
          }}
          product={selectedProduct}
          onSave={handleSaveProduct}
        />
      )}

      {/* Inventory Status Modal */}
      <InventoryStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false)
          setSelectedStatusCategory(null)
          setSelectedStatusItems([])
        }}
        category={selectedStatusCategory || ''}
        items={selectedStatusItems}
        color={
          selectedStatusCategory === 'Healthy' ? 'bg-green-600' :
          selectedStatusCategory === 'Low Stock' ? 'bg-orange-600' :
          selectedStatusCategory === 'Critical' ? 'bg-red-600' :
          selectedStatusCategory === 'Overstock' ? 'bg-blue-600' :
          'bg-yellow-600'
        }
        icon={
          selectedStatusCategory === 'Healthy' ? <CheckCircle2 className="w-6 h-6" /> :
          selectedStatusCategory === 'Low Stock' ? <AlertTriangle className="w-6 h-6" /> :
          selectedStatusCategory === 'Critical' ? <AlertTriangle className="w-6 h-6" /> :
          selectedStatusCategory === 'Overstock' ? <TrendingUp className="w-6 h-6" /> :
          <AlertTriangle className="w-6 h-6" />
        }
      />
    </div>
  )
}

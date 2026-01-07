'use client'

import { useState } from 'react'
import { Search, User, Package, Mail, Phone, Loader2, MessageCircle, Sparkles, Bell } from 'lucide-react'
import { findCustomerByEmail, findCustomerByPhone } from '@/lib/data'
import type { Customer } from '@/lib/data'
import { searchProducts, ProductSearchResult, generateProductKnowledgeGuide, ProductKnowledgeGuide } from '@/lib/product-search'
import { generateCustomerInsights, CustomerInsights } from '@/lib/customer-insights'
import CustomerInsightsModal from '@/components/shared/CustomerInsightsModal'
import ProductKnowledgeModal from '@/components/shared/ProductKnowledgeModal'
import ChatBot from '@/components/shared/ChatBot'

export default function SalesDashboard() {
  // Customer Lookup State
  const [customerSearchQuery, setCustomerSearchQuery] = useState('')
  const [customerSearchType, setCustomerSearchType] = useState<'email' | 'phone'>('email')
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [customerError, setCustomerError] = useState('')
  const [hasSearchedCustomer, setHasSearchedCustomer] = useState(false)
  const [customerInsights, setCustomerInsights] = useState<CustomerInsights | null>(null)
  const [isLoadingCustomerInsights, setIsLoadingCustomerInsights] = useState(false)
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false)

  // Product Lookup State
  const [productSearchQuery, setProductSearchQuery] = useState('')
  const [productSearchResults, setProductSearchResults] = useState<ProductSearchResult[]>([])
  const [isSearchingProducts, setIsSearchingProducts] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<ProductSearchResult | null>(null)
  const [productKnowledgeGuide, setProductKnowledgeGuide] = useState<ProductKnowledgeGuide | null>(null)
  const [isLoadingProductKnowledge, setIsLoadingProductKnowledge] = useState(false)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false)

  // ChatBot State
  const [isChatBotOpen, setIsChatBotOpen] = useState(false)

  // Customer Search Handler
  const handleCustomerSearch = () => {
    setCustomerError('')
    setHasSearchedCustomer(true)
    
    if (!customerSearchQuery.trim()) {
      setCustomerError('Please enter an email or phone number')
      setCustomer(null)
      return
    }

    let foundCustomer: Customer | undefined

    if (customerSearchType === 'email') {
      foundCustomer = findCustomerByEmail(customerSearchQuery)
    } else {
      foundCustomer = findCustomerByPhone(customerSearchQuery)
    }

    if (foundCustomer) {
      setCustomer(foundCustomer)
      setCustomerError('')
    } else {
      setCustomer(null)
      setCustomerError('Customer not found. Please check the email or phone number.')
    }
  }

  // Handle Customer Click - Open Insights Modal
  const handleCustomerClick = async (customer: Customer) => {
    setIsLoadingCustomerInsights(true)
    setIsCustomerModalOpen(true)
    try {
      const insights = await generateCustomerInsights(customer)
      setCustomerInsights(insights)
    } catch (error) {
      console.error('Error generating customer insights:', error)
    } finally {
      setIsLoadingCustomerInsights(false)
    }
  }

  // Product Search Handler
  const handleProductSearch = async () => {
    if (!productSearchQuery.trim()) {
      setProductSearchResults([])
      return
    }

    setIsSearchingProducts(true)
    try {
      const results = await searchProducts(productSearchQuery)
      setProductSearchResults(results)
    } catch (error) {
      console.error('Error searching products:', error)
      setProductSearchResults([])
    } finally {
      setIsSearchingProducts(false)
    }
  }

  // Handle Product Click - Open Knowledge Modal
  const handleProductClick = async (product: ProductSearchResult) => {
    setSelectedProduct(product)
    setIsProductModalOpen(true)
    setIsLoadingProductKnowledge(true)
    try {
      const guide = await generateProductKnowledgeGuide(
        product.productName,
        product.sku,
        product.category
      )
      setProductKnowledgeGuide(guide)
    } catch (error) {
      console.error('Error generating product knowledge:', error)
    } finally {
      setIsLoadingProductKnowledge(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Sales Associate Dashboard</h1>
        <p className="text-gray-600">Customer service and support</p>
      </div>

      {/* Customer Lookup and Product Lookup in one row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Customer Lookup */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Customer Lookup</h2>
          
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search by {customerSearchType === 'email' ? 'Email' : 'Phone'}
              </label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  {customerSearchType === 'email' ? (
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  ) : (
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  )}
                  <input
                    type={customerSearchType === 'email' ? 'email' : 'tel'}
                    value={customerSearchQuery}
                    onChange={(e) => setCustomerSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCustomerSearch()}
                    placeholder={customerSearchType === 'email' ? 'customer@email.com' : '+1-555-0101'}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleCustomerSearch}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  Search
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mb-4">
            <button
              onClick={() => {
                setCustomerSearchType('email')
                setCustomerSearchQuery('')
                setCustomer(null)
                setCustomerError('')
                setHasSearchedCustomer(false)
              }}
              className={`px-4 py-2 rounded-lg transition-colors ${
                customerSearchType === 'email'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Search by Email
            </button>
            <button
              onClick={() => {
                setCustomerSearchType('phone')
                setCustomerSearchQuery('')
                setCustomer(null)
                setCustomerError('')
                setHasSearchedCustomer(false)
              }}
              className={`px-4 py-2 rounded-lg transition-colors ${
                customerSearchType === 'phone'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Search by Phone
            </button>
          </div>

          {customerError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {customerError}
            </div>
          )}

          {/* Customer Overview Card */}
          {customer && (
            <div
              className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors"
              onClick={() => handleCustomerClick(customer)}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  {customer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                  <p className="text-sm text-gray-900">{customer.email}</p>
                </div>
                <div className="text-xs text-blue-600 font-medium">Click for details →</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-900">Total Spent: </span>
                  <span className="font-semibold text-gray-900">${customer.totalSpent.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-900">Orders: </span>
                  <span className="font-semibold text-gray-900">{customer.totalOrders}</span>
                </div>
                <div>
                  <span className="text-gray-900">Tier: </span>
                  <span className="font-semibold text-gray-900">{customer.loyaltyTier}</span>
                </div>
                <div>
                  <span className="text-gray-900">Online Orders: </span>
                  <span className="font-semibold text-gray-900">{customer.onlineShoppingFrequency || 0}</span>
                </div>
              </div>
            </div>
          )}

          {hasSearchedCustomer && !customer && !customerError && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
              <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 text-sm">No customer found. Try a different search.</p>
            </div>
          )}
        </div>

        {/* Product Lookup */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Product Lookup</h2>
          
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={productSearchQuery}
                onChange={(e) => setProductSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleProductSearch()
                  }
                }}
                placeholder="Search for products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleProductSearch}
              disabled={isSearchingProducts}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSearchingProducts ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Search className="w-5 h-5" />
              )}
              Search
            </button>
          </div>

          {/* Product Search Results */}
          {productSearchResults.length > 0 && (
            <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
              {productSearchResults.map((product) => (
                <div
                  key={product.sku}
                  onClick={() => handleProductClick(product)}
                  className="p-4 border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Package className="w-5 h-5 text-blue-600" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{product.productName}</h3>
                        <p className="text-sm text-gray-600">{product.category} • {product.sku}</p>
                      </div>
                    </div>
                    <div className="text-xs text-blue-600 font-medium">Click for guide →</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {productSearchQuery && productSearchResults.length === 0 && !isSearchingProducts && (
            <div className="mt-4 p-4 text-center text-gray-500 text-sm">
              No products found. Try a different search term.
            </div>
          )}
        </div>
      </div>

      {/* Alerts Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Bell className="w-6 h-6" />
          Alerts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-blue-200 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Bell className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">New products information available</h3>
                <p className="text-sm text-gray-600 mt-1">Check the latest product updates and new arrivals</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-green-200 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Bell className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Online sale discount notification</h3>
                <p className="text-sm text-gray-600 mt-1">Special discounts available for online purchases</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistance Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-200 p-8 mb-8">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Need More Insights or Assistance?</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            AI is here to help! Get instant answers to your sales questions, product information, 
            and customer insights powered by your data.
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
        profile="sales" 
        externalOpen={isChatBotOpen}
        onExternalOpenChange={setIsChatBotOpen}
      />

      {/* Customer Insights Modal */}
      {customer && (
        <CustomerInsightsModal
          isOpen={isCustomerModalOpen}
          onClose={() => {
            setIsCustomerModalOpen(false)
            setCustomerInsights(null)
          }}
          customerName={customer.name}
          customerEmail={customer.email}
          insights={customerInsights}
          isLoading={isLoadingCustomerInsights}
        />
      )}

      {/* Product Knowledge Modal */}
      {selectedProduct && (
        <ProductKnowledgeModal
          isOpen={isProductModalOpen}
          onClose={() => {
            setIsProductModalOpen(false)
            setSelectedProduct(null)
            setProductKnowledgeGuide(null)
          }}
          productName={selectedProduct.productName}
          sku={selectedProduct.sku}
          category={selectedProduct.category}
          knowledgeGuide={productKnowledgeGuide}
          isLoading={isLoadingProductKnowledge}
        />
      )}
    </div>
  )
}

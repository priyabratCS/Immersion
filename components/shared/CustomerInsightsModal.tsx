'use client'

import { X, Loader2, Star, Gift, ShoppingBag, TrendingUp, Lightbulb, Info, Users, Package } from 'lucide-react'
import { CustomerInsights } from '@/lib/customer-insights'

interface CustomerInsightsModalProps {
  isOpen: boolean
  onClose: () => void
  customerName: string
  customerEmail: string
  insights: CustomerInsights | null
  isLoading: boolean
}

export default function CustomerInsightsModal({
  isOpen,
  onClose,
  customerName,
  customerEmail,
  insights,
  isLoading
}: CustomerInsightsModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Customer Details</h2>
            <p className="text-sm text-blue-100 mt-1">{customerName}</p>
            <p className="text-xs text-blue-200 mt-1">{customerEmail}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-600">Generating customer insights...</p>
            </div>
          ) : insights ? (
            <div className="space-y-6">
              {/* Loyalty Tier */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 border border-purple-200">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Loyalty Tier: {insights.loyaltyTier}</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {insights.tierBenefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-2 flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Discounts */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Gift className="w-5 h-5 text-green-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Active Discounts</h3>
                </div>
                <div className="space-y-2">
                  {insights.activeDiscounts.map((discount, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="w-2 h-2 rounded-full bg-green-600" />
                      <span className="text-gray-700 font-medium">{discount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Products */}
              {insights.suggestedProducts && insights.suggestedProducts.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Suggested Products</h3>
                  </div>
                  <div className="space-y-3">
                    {insights.suggestedProducts.map((product, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg hover:bg-blue-50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-gray-900">{product.productName}</p>
                            <p className="text-sm text-gray-600">{product.category} • {product.sku}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">
                          <span className="font-medium">Why recommended: </span>
                          {product.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Purchase Patterns */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Purchase Patterns</h3>
                </div>
                <ul className="space-y-2">
                  {insights.purchasePatterns.map((pattern, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                      <span className="text-gray-700">{pattern}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sales Tips */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Sales Tips</h3>
                </div>
                <ul className="space-y-3">
                  {insights.salesTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="text-blue-600 mt-1">💡</span>
                      <span className="text-gray-700">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Information */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="w-5 h-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Key Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {insights.keyInformation.map((info, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-600 mt-2 flex-shrink-0" />
                      <span className="text-gray-700 text-sm">{info}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Preferences */}
              {insights.customerPreferences && insights.customerPreferences.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Users className="w-5 h-5 text-purple-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Customer Preferences</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {insights.customerPreferences.map((preference, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                      >
                        {preference}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">Failed to load customer insights. Please try again.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}





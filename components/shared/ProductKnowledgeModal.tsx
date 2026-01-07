'use client'

import { X, Loader2, CheckCircle, Star, Users, DollarSign, Lightbulb } from 'lucide-react'
import { ProductKnowledgeGuide } from '@/lib/product-search'

interface ProductKnowledgeModalProps {
  isOpen: boolean
  onClose: () => void
  productName: string
  sku: string
  category: string
  knowledgeGuide: ProductKnowledgeGuide | null
  isLoading: boolean
}

export default function ProductKnowledgeModal({
  isOpen,
  onClose,
  productName,
  sku,
  category,
  knowledgeGuide,
  isLoading
}: ProductKnowledgeModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Product Knowledge Guide</h2>
            <p className="text-sm text-blue-100 mt-1">{productName}</p>
            <p className="text-xs text-blue-200 mt-1">SKU: {sku} • Category: {category}</p>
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
              <p className="text-gray-600">Generating knowledge guide...</p>
            </div>
          ) : knowledgeGuide ? (
            <div className="space-y-6">
              {/* Sales Pitch */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <Star className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Sales Pitch</h3>
                </div>
                <p className="text-gray-800 text-lg leading-relaxed">{knowledgeGuide.salesPitch}</p>
              </div>

              {/* Use Cases */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Use Cases</h3>
                </div>
                <ul className="space-y-3">
                  {knowledgeGuide.useCases.map((useCase, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{useCase}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Advantages */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Key Advantages</h3>
                </div>
                <ul className="space-y-3">
                  {knowledgeGuide.advantages.map((advantage, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-2" />
                      <span className="text-gray-700">{advantage}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Features */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Key Features</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {knowledgeGuide.keyFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Target Customers */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Target Customers</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {knowledgeGuide.targetCustomers.map((customer, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                    >
                      {customer}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pricing Tips */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Pricing Tips</h3>
                </div>
                <ul className="space-y-2">
                  {knowledgeGuide.pricingTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-green-600 mt-1">💡</span>
                      <span className="text-gray-700">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">Failed to load knowledge guide. Please try again.</p>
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





'use client'

import { X, Package } from 'lucide-react'

interface InventoryStatusModalProps {
  isOpen: boolean
  onClose: () => void
  category: string
  items: any[]
  color: string
  icon: React.ReactNode
}

export default function InventoryStatusModal({
  isOpen,
  onClose,
  category,
  items,
  color,
  icon
}: InventoryStatusModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className={`${color} text-white p-6 rounded-t-2xl flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            {icon}
            <div>
              <h2 className="text-xl font-bold">{category} Items</h2>
              <p className="text-sm opacity-90">{items.length} items</p>
            </div>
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
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">SKU</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Product Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Current Stock</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Sales Velocity</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-mono text-gray-900">{item.sku}</td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{item.productName}</td>
                    <td className="py-3 px-4 text-sm">{item.currentStock}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'critical' ? 'bg-red-100 text-red-800' :
                        item.status === 'low_stock' ? 'bg-yellow-100 text-yellow-800' :
                        item.status === 'overstock' ? 'bg-blue-100 text-blue-800' :
                        item.status === 'stale' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{item.salesVelocity7Days} units/week</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{item.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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





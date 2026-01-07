'use client'

import { useParams, useRouter } from 'next/navigation'
import ExecutiveDashboard from '@/components/dashboards/ExecutiveDashboard'
import MarketingDashboard from '@/components/dashboards/MarketingDashboard'
import OperationsDashboard from '@/components/dashboards/OperationsDashboard'
import SalesDashboard from '@/components/dashboards/SalesDashboard'
import HRDashboard from '@/components/dashboards/HRDashboard'
import { ArrowLeft } from 'lucide-react'

export default function DashboardPage() {
  const params = useParams()
  const router = useRouter()
  const profile = params?.profile as string

  const renderDashboard = () => {
    switch (profile) {
      case 'executive':
        return <ExecutiveDashboard />
      case 'marketing':
        return <MarketingDashboard />
      case 'operations':
        return <OperationsDashboard />
      case 'sales':
        return <SalesDashboard />
      case 'hr':
        return <HRDashboard />
      default:
        return (
          <div className="text-center py-20">
            <p className="text-xl text-gray-600">Profile not found</p>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Profile Selection</span>
          </button>
        </div>
      </div>
      {renderDashboard()}
    </div>
  )
}


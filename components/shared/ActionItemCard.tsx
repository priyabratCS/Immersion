'use client'

import { CheckCircle2, Clock, AlertCircle } from 'lucide-react'

interface ActionItemCardProps {
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  owner: string
  estimatedImpact: string
}

export default function ActionItemCard({
  priority,
  title,
  description,
  owner,
  estimatedImpact
}: ActionItemCardProps) {
  const priorityConfig = {
    high: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      badgeBg: 'bg-red-100',
      icon: AlertCircle,
      label: 'High Priority'
    },
    medium: {
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-800',
      badgeBg: 'bg-amber-100',
      icon: Clock,
      label: 'Medium Priority'
    },
    low: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-800',
      badgeBg: 'bg-blue-100',
      icon: CheckCircle2,
      label: 'Low Priority'
    }
  }

  const config = priorityConfig[priority]
  const Icon = config.icon

  return (
    <div className={`${config.bgColor} ${config.borderColor} border-2 rounded-xl p-5 hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${config.textColor}`} />
          <span className={`${config.badgeBg} ${config.textColor} px-2 py-1 rounded-full text-xs font-semibold`}>
            {config.label}
          </span>
        </div>
      </div>
      
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-700 mb-4 leading-relaxed">{description}</p>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase">Owner:</span>
          <span className="text-sm font-medium text-gray-900">{owner}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase">Impact:</span>
          <span className="text-sm font-medium text-green-700">{estimatedImpact}</span>
        </div>
      </div>
    </div>
  )
}

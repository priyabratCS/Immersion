import { AlertTriangle, Info, AlertCircle } from 'lucide-react'

interface AlertCardProps {
  type: 'critical' | 'warning' | 'info'
  title: string
  message: string
}

export default function AlertCard({ type, title, message }: AlertCardProps) {
  const styles = {
    critical: {
      bg: 'bg-red-50 border-red-200',
      icon: AlertTriangle,
      iconColor: 'text-red-600',
      titleColor: 'text-red-900',
      textColor: 'text-red-700'
    },
    warning: {
      bg: 'bg-orange-50 border-orange-200',
      icon: AlertCircle,
      iconColor: 'text-orange-600',
      titleColor: 'text-orange-900',
      textColor: 'text-orange-700'
    },
    info: {
      bg: 'bg-blue-50 border-blue-200',
      icon: Info,
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900',
      textColor: 'text-blue-700'
    }
  }

  const style = styles[type]
  const Icon = style.icon

  return (
    <div className={`${style.bg} border rounded-lg p-4 flex items-start gap-3`}>
      <Icon className={`w-5 h-5 ${style.iconColor} flex-shrink-0 mt-0.5`} />
      <div>
        <h4 className={`font-semibold ${style.titleColor} mb-1`}>{title}</h4>
        <p className={`text-sm ${style.textColor}`}>{message}</p>
      </div>
    </div>
  )
}


'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Briefcase, 
  TrendingUp, 
  ShoppingCart, 
  Users, 
  BarChart3,
  ArrowRight
} from 'lucide-react'

const profiles = [
  {
    id: 'executive',
    name: 'C-Level Executive',
    icon: Briefcase,
    color: 'bg-gradient-to-br from-purple-600 to-indigo-700',
    description: 'Strategic visibility and risk management'
  },
  {
    id: 'marketing',
    name: 'Marketing Manager',
    icon: TrendingUp,
    color: 'bg-gradient-to-br from-blue-600 to-cyan-600',
    description: 'Conversion optimization and customer engagement'
  },
  {
    id: 'operations',
    name: 'Operations Manager',
    icon: ShoppingCart,
    color: 'bg-gradient-to-br from-green-600 to-emerald-600',
    description: 'Inventory and supply chain management'
  },
  {
    id: 'sales',
    name: 'Sales Associate',
    icon: Users,
    color: 'bg-gradient-to-br from-orange-600 to-red-600',
    description: 'Customer service and support'
  },
  {
    id: 'hr',
    name: 'HR Manager',
    icon: BarChart3,
    color: 'bg-gradient-to-br from-pink-600 to-rose-600',
    description: 'Employee analytics and workforce management'
  }
]

export default function Home() {
  const router = useRouter()
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null)

  const handleProfileSelect = (profileId: string) => {
    setSelectedProfile(profileId)
    setTimeout(() => {
      router.push(`/dashboard/${profileId}`)
    }, 300)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Meridian Retail Platform
          </h1>
          <p className="text-xl text-slate-300">
            Intelligent platform for retail management
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {profiles.map((profile) => {
            const Icon = profile.icon
            return (
              <button
                key={profile.id}
                onClick={() => handleProfileSelect(profile.id)}
                className={`${profile.color} p-6 rounded-2xl shadow-2xl transform transition-all duration-300 hover:scale-105 hover:shadow-3xl text-left group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-white/20 p-3 rounded-lg">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <ArrowRight className="w-6 h-6 text-white/70 group-hover:translate-x-2 transition-transform" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  {profile.name}
                </h2>
                <p className="text-white/80 text-sm">
                  {profile.description}
                </p>
              </button>
            )
          })}
        </div>

        <div className="mt-12 text-center text-slate-400 text-sm">
          Select your profile to access your personalized dashboard
        </div>
      </div>
    </div>
  )
}


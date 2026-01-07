'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import EmployeeProfileModal from '@/components/shared/EmployeeProfileModal'
import ChatBot from '@/components/shared/ChatBot'
import {
  Users,
  TrendingUp,
  BookOpen,
  Calendar,
  AlertTriangle,
  Search,
  GraduationCap,
  Upload,
  FileText,
  X
} from 'lucide-react'
import { getEmployeeData, getCustomerData, getInventoryData } from '@/lib/data'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LabelList } from 'recharts'

export default function HRDashboard() {
  const [employeeData, setEmployeeData] = useState<any>(null)
  const [customerData, setCustomerData] = useState<any>(null)
  const [inventoryData, setInventoryData] = useState<any>(null)
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isChatBotOpen, setIsChatBotOpen] = useState(false)

  useEffect(() => {
    setEmployeeData(getEmployeeData())
    setCustomerData(getCustomerData())
    setInventoryData(getInventoryData())
  }, [])

  if (!employeeData || !customerData || !inventoryData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const trainingGaps = employeeData.metrics.trainingGaps
  const totalTrainingGaps = Object.values(trainingGaps).reduce((sum: number, val: any) => sum + val, 0)

  const turnoverByRoleData = Object.entries(employeeData.metrics.turnoverByRole).map(([role, rate]) => ({
    role,
    rate: rate as number
  }))

  const turnoverByRegionData = Object.entries(employeeData.metrics.turnoverByRegion).map(([region, rate]) => ({
    region,
    rate: rate as number
  }))

  const turnoverByStoreData = Object.entries(employeeData.metrics.turnoverByStore).map(([store, rate]) => ({
    store,
    rate: rate as number
  }))

  const highStressEmployees = employeeData.employees.filter((emp: any) => emp.stressLevel === 'High')
  const storesWithStockIssues = inventoryData.inventory
    .filter((item: any) => item.status === 'out_of_stock' || item.status === 'critical')
    .length

  // Employee search handler
  const handleEmployeeSearch = () => {
    if (!employeeSearchQuery.trim() || !employeeData) {
      setSearchResults([])
      return
    }

    const query = employeeSearchQuery.toLowerCase()
    const results = employeeData.employees.filter((emp: any) =>
      emp.name.toLowerCase().includes(query) ||
      emp.id.toLowerCase().includes(query) ||
      emp.role.toLowerCase().includes(query) ||
      emp.store.toLowerCase().includes(query) ||
      emp.department?.toLowerCase().includes(query) ||
      emp.region?.toLowerCase().includes(query)
    )
    setSearchResults(results)
  }

  const handleEmployeeSelect = (employee: any) => {
    setSelectedEmployee(employee)
    setIsEmployeeModalOpen(true)
    setEmployeeSearchQuery('')
    setSearchResults([])
  }

  // File upload handlers (dummy - doesn't save)
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = Array.from(e.dataTransfer.files)
    setUploadedFiles(prev => [...prev, ...files])
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setUploadedFiles(prev => [...prev, ...files])
    }
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  // Training suggestions based on data
  const trainingSuggestions = [
    {
      title: 'New System Training Program',
      description: `Address ${trainingGaps.newSystem} employees who haven't completed new system training`,
      priority: 'high' as const,
      targetAudience: 'All employees with incomplete training',
      estimatedDuration: '4 hours',
      category: 'Technical Skills',
      reason: `Based on training gap analysis: ${trainingGaps.newSystem} employees need new system training`
    },
    {
      title: 'Customer Service Excellence Workshop',
      description: `Improve customer service skills for ${trainingGaps.customerService} employees with incomplete training`,
      priority: 'high' as const,
      targetAudience: 'Sales Associates and Store Staff',
      estimatedDuration: '6 hours',
      category: 'Soft Skills',
      reason: `Customer complaints linked to staff: ${employeeData.metrics.customerComplaintsLinkedToStaff} incidents`
    },
    {
      title: 'Stress Management & Work-Life Balance',
      description: `Support ${highStressEmployees.length} high-stress employees with stress management techniques`,
      priority: 'medium' as const,
      targetAudience: 'High-stress employees',
      estimatedDuration: '3 hours',
      category: 'Wellness',
      reason: `${employeeData.metrics.highStressEmployees} employees identified with high stress levels`
    },
    {
      title: 'Sales Associate Onboarding Intensive',
      description: `Comprehensive onboarding program to address ${employeeData.metrics.turnoverByRole['Sales Associate']}% turnover rate`,
      priority: 'high' as const,
      targetAudience: 'New Sales Associates',
      estimatedDuration: '16 hours',
      category: 'Onboarding',
      reason: `Sales Associate role shows ${employeeData.metrics.turnoverByRole['Sales Associate']}% turnover rate`
    },
    {
      title: 'Inventory Management Fundamentals',
      description: `Train ${trainingGaps.inventoryManagement} employees on inventory management best practices`,
      priority: 'medium' as const,
      targetAudience: 'Operations and Store Staff',
      estimatedDuration: '5 hours',
      category: 'Operations',
      reason: `${trainingGaps.inventoryManagement} employees need inventory management training`
    },
    {
      title: 'Schedule Predictability & Time Management',
      description: `Improve schedule predictability (currently ${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%) through better planning`,
      priority: 'medium' as const,
      targetAudience: 'Store Managers and HR',
      estimatedDuration: '4 hours',
      category: 'Management',
      reason: `Average schedule predictability is ${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%`
    }
  ]

  const alerts = [
    {
      type: 'critical' as const,
      title: 'Training Gaps for New Systems',
      message: `${trainingGaps.newSystem} employees have not completed new system training. This may impact customer experience.`
    },
    {
      type: 'warning' as const,
      title: 'Customer Complaints Linked to Staff Shortages',
      message: `${employeeData.metrics.customerComplaintsLinkedToStaff} customer complaints are linked to staff-related issues, particularly in high-stress stores.`
    },
    {
      type: 'warning' as const,
      title: 'High Turnover in Sales Associate Role',
      message: `Sales Associate role shows ${employeeData.metrics.turnoverByRole['Sales Associate']}% turnover rate, significantly above target.`
    }
  ]

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">HR Manager Dashboard</h1>
        <p className="text-gray-600">Employee analytics and workforce management</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Employee Turnover Rate"
          value={`${employeeData.metrics.turnoverRate}%`}
          change={`+${(employeeData.metrics.turnoverRate - employeeData.metrics.previousQuarterTurnoverRate).toFixed(1)}%`}
          trend="down"
          icon={TrendingUp}
          iconColor="text-red-600"
        />
        <KPICard
          title="Training Completion"
          value={`${((1 - totalTrainingGaps / (employeeData.metrics.totalEmployees * 3)) * 100).toFixed(0)}%`}
          change={`${totalTrainingGaps} gaps`}
          trend="neutral"
          icon={BookOpen}
          iconColor="text-blue-600"
        />
        <KPICard
          title="Schedule Predictability"
          value={`${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%`}
          icon={Calendar}
          iconColor="text-green-600"
        />
        <KPICard
          title="High-Stress Employees"
          value={employeeData.metrics.highStressEmployees}
          icon={AlertTriangle}
          iconColor="text-orange-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnover by Role</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={turnoverByRoleData} margin={{ top: 20, right: 30, left: 0, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis 
                dataKey="role" 
                angle={-45} 
                textAnchor="end" 
                height={100}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                formatter={(value: any) => [`${value}%`, 'Turnover Rate']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="rate" fill="url(#colorTurnoverRole)" radius={[8, 8, 0, 0]}>
                <LabelList 
                  dataKey="rate" 
                  position="top" 
                  formatter={(value: any) => `${value}%`}
                  style={{ fill: '#374151', fontSize: '12px', fontWeight: 600 }}
                />
              </Bar>
              <defs>
                <linearGradient id="colorTurnoverRole" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#dc2626" stopOpacity={0.9}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnover by Region</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={turnoverByRegionData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis 
                dataKey="region"
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                formatter={(value: any) => [`${value}%`, 'Turnover Rate']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="rate" fill="url(#colorTurnoverRegion)" radius={[8, 8, 0, 0]}>
                <LabelList 
                  dataKey="rate" 
                  position="top" 
                  formatter={(value: any) => `${value}%`}
                  style={{ fill: '#374151', fontSize: '12px', fontWeight: 600 }}
                />
              </Bar>
              <defs>
                <linearGradient id="colorTurnoverRegion" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.9}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnover by Store</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={turnoverByStoreData} margin={{ top: 20, right: 30, left: 0, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis 
                dataKey="store" 
                angle={-45} 
                textAnchor="end" 
                height={100}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                formatter={(value: any) => [`${value}%`, 'Turnover Rate']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="rate" fill="url(#colorTurnoverStore)" radius={[8, 8, 0, 0]}>
                <LabelList 
                  dataKey="rate" 
                  position="top" 
                  formatter={(value: any) => `${value}%`}
                  style={{ fill: '#374151', fontSize: '12px', fontWeight: 600 }}
                />
              </Bar>
              <defs>
                <linearGradient id="colorTurnoverStore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.9}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Stress Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { 
                    name: 'High Stress', 
                    value: employeeData.employees.filter((emp: any) => emp.stressLevel === 'High').length,
                    color: '#ef4444'
                  },
                  { 
                    name: 'Medium Stress', 
                    value: employeeData.employees.filter((emp: any) => emp.stressLevel === 'Medium').length,
                    color: '#f59e0b'
                  },
                  { 
                    name: 'Low Stress', 
                    value: employeeData.employees.filter((emp: any) => emp.stressLevel === 'Low').length,
                    color: '#10b981'
                  }
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {[
                  { name: 'High Stress', value: employeeData.employees.filter((emp: any) => emp.stressLevel === 'High').length, color: '#ef4444' },
                  { name: 'Medium Stress', value: employeeData.employees.filter((emp: any) => emp.stressLevel === 'Medium').length, color: '#f59e0b' },
                  { name: 'Low Stress', value: employeeData.employees.filter((emp: any) => emp.stressLevel === 'Low').length, color: '#10b981' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: any) => [value, 'Employees']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Training Completion Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Training Completion Status</h3>
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">New System Training</span>
              <span className="text-sm font-semibold text-gray-900">
                {employeeData.metrics.totalEmployees - trainingGaps.newSystem}/{employeeData.metrics.totalEmployees}
                <span className="text-xs text-gray-500 ml-1">
                  ({(((employeeData.metrics.totalEmployees - trainingGaps.newSystem) / employeeData.metrics.totalEmployees) * 100).toFixed(0)}%)
                </span>
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${((employeeData.metrics.totalEmployees - trainingGaps.newSystem) / employeeData.metrics.totalEmployees) * 100}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Customer Service Training</span>
              <span className="text-sm font-semibold text-gray-900">
                {employeeData.metrics.totalEmployees - trainingGaps.customerService}/{employeeData.metrics.totalEmployees}
                <span className="text-xs text-gray-500 ml-1">
                  ({(((employeeData.metrics.totalEmployees - trainingGaps.customerService) / employeeData.metrics.totalEmployees) * 100).toFixed(0)}%)
                </span>
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${((employeeData.metrics.totalEmployees - trainingGaps.customerService) / employeeData.metrics.totalEmployees) * 100}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Inventory Management Training</span>
              <span className="text-sm font-semibold text-gray-900">
                {employeeData.metrics.totalEmployees - trainingGaps.inventoryManagement}/{employeeData.metrics.totalEmployees}
                <span className="text-xs text-gray-500 ml-1">
                  ({(((employeeData.metrics.totalEmployees - trainingGaps.inventoryManagement) / employeeData.metrics.totalEmployees) * 100).toFixed(0)}%)
                </span>
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${((employeeData.metrics.totalEmployees - trainingGaps.inventoryManagement) / employeeData.metrics.totalEmployees) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Employee Search */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-6 h-6" />
          Employee Search
        </h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={employeeSearchQuery}
                onChange={(e) => {
                  setEmployeeSearchQuery(e.target.value)
                  if (e.target.value.trim()) {
                    handleEmployeeSearch()
                  } else {
                    setSearchResults([])
                  }
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleEmployeeSearch()
                  }
                }}
                placeholder="Search by name, ID, role, store, department, or region..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleEmployeeSearch}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              Search
            </button>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
              <div className="max-h-64 overflow-y-auto">
                {searchResults.map((employee) => (
                  <div
                    key={employee.id}
                    onClick={() => handleEmployeeSelect(employee)}
                    className="p-4 border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                          {employee.name.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{employee.name}</h3>
                          <p className="text-sm text-gray-600">{employee.role} • {employee.store}</p>
                          <p className="text-xs text-gray-500 mt-1">ID: {employee.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            employee.stressLevel === 'High' ? 'bg-red-100 text-red-800' :
                            employee.stressLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {employee.stressLevel} Stress
                          </span>
                          <p className="text-xs text-gray-500 mt-1">
                            Score: {employee.performanceScore.toFixed(1)}/5.0
                          </p>
                        </div>
                        <div className="text-blue-600">
                          <Users className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {employeeSearchQuery && searchResults.length === 0 && (
            <div className="mt-4 p-4 text-center text-gray-500 text-sm">
              No employees found. Try a different search term.
            </div>
          )}
        </div>
      </div>

      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">HR Alerts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert, index) => (
            <AlertCard key={index} {...alert} />
          ))}
        </div>
      </div>

      {/* Training Suggestions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <GraduationCap className="w-6 h-6" />
          Training Suggestions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainingSuggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow ${
                suggestion.priority === 'high' ? 'border-red-200' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-lg mb-2">{suggestion.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                </div>
                {suggestion.priority === 'high' && (
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium ml-2">
                    High Priority
                  </span>
                )}
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-500">Category: </span>
                  <span className="text-gray-900 font-medium">{suggestion.category}</span>
                </div>
                <div>
                  <span className="text-gray-500">Duration: </span>
                  <span className="text-gray-900 font-medium">{suggestion.estimatedDuration}</span>
                </div>
                <div>
                  <span className="text-gray-500">Audience: </span>
                  <span className="text-gray-900 font-medium">{suggestion.targetAudience}</span>
                </div>
                <div className="mt-3 p-2 bg-blue-50 rounded border border-blue-200">
                  <p className="text-xs text-gray-700">
                    <span className="font-medium">Reason: </span>
                    {suggestion.reason}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Knowledge Documents Upload */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-6 h-6" />
          Upload Knowledge Documents
        </h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-4">
            Upload policies, procedures, and knowledge documents. AI will use these to answer questions and provide insights to your team.
          </p>
          
          {/* Drag and Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <Upload className={`w-12 h-12 mx-auto mb-4 ${
              isDragging ? 'text-blue-600' : 'text-gray-400'
            }`} />
            <p className="text-gray-700 font-medium mb-2">
              Drag and drop files here, or click to select files
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Supported formats: PDF, DOC, DOCX, TXT (Max 10MB per file)
            </p>
            <input
              type="file"
              id="file-upload"
              multiple
              onChange={handleFileInput}
              className="hidden"
              accept=".pdf,.doc,.docx,.txt"
            />
            <label
              htmlFor="file-upload"
              className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
            >
              Select Files
            </label>
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Uploaded Files</h3>
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="p-1 hover:bg-red-100 rounded transition-colors"
                      aria-label="Remove file"
                    >
                      <X className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ChatBot */}
      <ChatBot 
        profile="hr" 
        externalOpen={isChatBotOpen}
        onExternalOpenChange={setIsChatBotOpen}
      />

      {/* Employee Profile Modal */}
      <EmployeeProfileModal
        isOpen={isEmployeeModalOpen}
        onClose={() => {
          setIsEmployeeModalOpen(false)
          setSelectedEmployee(null)
        }}
        employee={selectedEmployee}
      />
    </div>
  )
}

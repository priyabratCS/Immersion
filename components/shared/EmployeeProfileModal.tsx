'use client'

import { X, User, Briefcase, MapPin, Calendar, TrendingUp, AlertTriangle, CheckCircle, Clock, Star, MessageSquare } from 'lucide-react'

interface Employee {
  id: string
  name: string
  gender: string
  role: string
  department: string
  store: string
  region: string
  hireDate: string
  status: string
  trainingCompleted: {
    newSystem: boolean
    customerService: boolean
    inventoryManagement: boolean
  }
  schedulePredictability: number
  stressLevel: string
  customerComplaints: number
  performanceScore: number
}

interface EmployeeProfileModalProps {
  isOpen: boolean
  onClose: () => void
  employee: Employee | null
}

export default function EmployeeProfileModal({
  isOpen,
  onClose,
  employee
}: EmployeeProfileModalProps) {
  if (!isOpen || !employee) return null

  const getStressColor = (level: string) => {
    switch (level) {
      case 'High':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'Low':
        return 'bg-green-100 text-green-800 border-green-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getPerformanceColor = (score: number) => {
    if (score >= 4.5) return 'text-green-600'
    if (score >= 3.5) return 'text-blue-600'
    if (score >= 2.5) return 'text-yellow-600'
    return 'text-red-600'
  }

  const trainingComplete = employee.trainingCompleted.newSystem && 
    employee.trainingCompleted.customerService && 
    employee.trainingCompleted.inventoryManagement

  const yearsOfService = Math.floor(
    (new Date().getTime() - new Date(employee.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 365)
  )

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Employee Profile</h2>
            <p className="text-sm text-blue-100 mt-1">{employee.name}</p>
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
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {employee.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{employee.name}</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Employee ID: </span>
                      <span className="font-semibold text-gray-900">{employee.id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Gender: </span>
                      <span className="font-semibold text-gray-900">{employee.gender}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Status: </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {employee.status}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Years of Service: </span>
                      <span className="font-semibold text-gray-900">{yearsOfService} years</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Role & Location */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <h4 className="font-semibold text-gray-900">Role</h4>
                </div>
                <p className="text-gray-700">{employee.role}</p>
                <p className="text-sm text-gray-600 mt-1">{employee.department}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-green-600" />
                  <h4 className="font-semibold text-gray-900">Location</h4>
                </div>
                <p className="text-gray-700">{employee.store}</p>
                <p className="text-sm text-gray-600 mt-1">{employee.region} Region</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <h4 className="font-semibold text-gray-900">Hire Date</h4>
                </div>
                <p className="text-gray-700">{new Date(employee.hireDate).toLocaleDateString()}</p>
                <p className="text-sm text-gray-600 mt-1">Hired {yearsOfService} years ago</p>
              </div>
            </div>

            {/* Performance & Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-yellow-600" />
                  <h4 className="font-semibold text-gray-900">Performance Score</h4>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`text-4xl font-bold ${getPerformanceColor(employee.performanceScore)}`}>
                    {employee.performanceScore.toFixed(1)}
                  </div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${
                          employee.performanceScore >= 4.5 ? 'bg-green-600' :
                          employee.performanceScore >= 3.5 ? 'bg-blue-600' :
                          employee.performanceScore >= 2.5 ? 'bg-yellow-600' : 'bg-red-600'
                        }`}
                        style={{ width: `${(employee.performanceScore / 5) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Out of 5.0</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className={`w-5 h-5 ${
                    employee.stressLevel === 'High' ? 'text-red-600' :
                    employee.stressLevel === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                  }`} />
                  <h4 className="font-semibold text-gray-900">Stress Level</h4>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-4 py-2 rounded-lg border-2 font-bold text-lg ${getStressColor(employee.stressLevel)}`}>
                    {employee.stressLevel}
                  </span>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${
                          employee.stressLevel === 'High' ? 'bg-red-600' :
                          employee.stressLevel === 'Medium' ? 'bg-yellow-600' : 'bg-green-600'
                        }`}
                        style={{ 
                          width: `${employee.stressLevel === 'High' ? 100 : employee.stressLevel === 'Medium' ? 50 : 25}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Predictability */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-gray-900">Schedule Predictability</h4>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-3xl font-bold text-blue-600">
                  {(employee.schedulePredictability * 100).toFixed(0)}%
                </div>
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full"
                      style={{ width: `${employee.schedulePredictability * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {employee.schedulePredictability >= 0.8 ? 'Highly Predictable' :
                     employee.schedulePredictability >= 0.6 ? 'Moderately Predictable' :
                     'Low Predictability'}
                  </p>
                </div>
              </div>
            </div>

            {/* Training Status */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className={`w-5 h-5 ${trainingComplete ? 'text-green-600' : 'text-orange-600'}`} />
                  <h4 className="font-semibold text-gray-900">Training Status</h4>
                </div>
                {trainingComplete && (
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    All Complete
                  </span>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">New System Training</span>
                  {employee.trainingCompleted.newSystem ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                  )}
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Customer Service Training</span>
                  {employee.trainingCompleted.customerService ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                  )}
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Inventory Management Training</span>
                  {employee.trainingCompleted.inventoryManagement ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                  )}
                </div>
              </div>
            </div>

            {/* Customer Complaints */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className={`w-5 h-5 ${
                  employee.customerComplaints === 0 ? 'text-green-600' :
                  employee.customerComplaints <= 2 ? 'text-yellow-600' : 'text-red-600'
                }`} />
                <h4 className="font-semibold text-gray-900">Customer Complaints</h4>
              </div>
              <div className="flex items-center gap-4">
                <div className={`text-4xl font-bold ${
                  employee.customerComplaints === 0 ? 'text-green-600' :
                  employee.customerComplaints <= 2 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {employee.customerComplaints}
                </div>
                <div>
                  <p className="text-gray-700">
                    {employee.customerComplaints === 0 ? 'No complaints - Excellent!' :
                     employee.customerComplaints <= 2 ? 'Low number of complaints' :
                     'High number of complaints - Action needed'}
                  </p>
                </div>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-6 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-3">Quick Summary</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">Role: </span>
                  <span className="font-medium text-gray-900">{employee.role}</span>
                </div>
                <div>
                  <span className="text-gray-600">Location: </span>
                  <span className="font-medium text-gray-900">{employee.store}</span>
                </div>
                <div>
                  <span className="text-gray-600">Performance: </span>
                  <span className={`font-medium ${getPerformanceColor(employee.performanceScore)}`}>
                    {employee.performanceScore.toFixed(1)}/5.0
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Stress: </span>
                  <span className={`font-medium ${
                    employee.stressLevel === 'High' ? 'text-red-600' :
                    employee.stressLevel === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {employee.stressLevel}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Schedule Predictability: </span>
                  <span className="font-medium text-gray-900">
                    {(employee.schedulePredictability * 100).toFixed(0)}%
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Training: </span>
                  <span className={`font-medium ${trainingComplete ? 'text-green-600' : 'text-orange-600'}`}>
                    {trainingComplete ? 'Complete' : 'Incomplete'}
                  </span>
                </div>
              </div>
            </div>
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



import customerData from '@/data/customer-data.json'
import inventoryData from '@/data/inventory-data.json'
import employeeData from '@/data/employee-data.json'
import feedbackData from '@/data/feedback-data.json'

export type Customer = typeof customerData.customers[0]
export type InventoryItem = typeof inventoryData.inventory[0]
export type Employee = typeof employeeData.employees[0]
export type Feedback = typeof feedbackData.feedbacks[0]

export const getCustomerData = () => customerData
export const getInventoryData = () => inventoryData
export const getEmployeeData = () => employeeData
export const getFeedbackData = () => feedbackData

export const findCustomerByEmail = (email: string): Customer | undefined => {
  return customerData.customers.find(
    (c) => c.email.toLowerCase() === email.toLowerCase()
  )
}

export const findCustomerByPhone = (phone: string): Customer | undefined => {
  return customerData.customers.find(
    (c) => c.phone.replace(/\D/g, '') === phone.replace(/\D/g, '')
  )
}


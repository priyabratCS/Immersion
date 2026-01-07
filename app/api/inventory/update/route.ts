import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const { sku, productName, description } = await request.json()

    const filePath = path.join(process.cwd(), 'data', 'inventory-data.json')
    const fileContents = fs.readFileSync(filePath, 'utf8')
    const inventoryData = JSON.parse(fileContents)

    const productIndex = inventoryData.inventory.findIndex((item: any) => item.sku === sku)
    
    if (productIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Update product name if provided
    if (productName !== undefined) {
      inventoryData.inventory[productIndex].productName = productName.trim()
    }

    // Update description
    if (description !== undefined) {
      const trimmedDescription = description.trim()
      if (trimmedDescription === '') {
        // Remove description field if empty
        delete inventoryData.inventory[productIndex].description
      } else {
        inventoryData.inventory[productIndex].description = trimmedDescription
      }
    }

    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(inventoryData, null, 2), 'utf8')

    return NextResponse.json({ 
      success: true, 
      product: inventoryData.inventory[productIndex] 
    })
  } catch (error) {
    console.error('Error updating inventory:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update inventory' },
      { status: 500 }
    )
  }
}



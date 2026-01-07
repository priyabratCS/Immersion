import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const campaign = await request.json()

    const filePath = path.join(process.cwd(), 'data', 'campaigns-data.json')
    const fileContents = fs.readFileSync(filePath, 'utf8')
    const data = JSON.parse(fileContents)

    // Add the new campaign
    data.campaigns.push(campaign)

    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')

    return NextResponse.json({ success: true, campaign })
  } catch (error) {
    console.error('Error saving campaign:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to save campaign' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'campaigns-data.json')
    const fileContents = fs.readFileSync(filePath, 'utf8')
    const data = JSON.parse(fileContents)

    return NextResponse.json({ success: true, campaigns: data.campaigns })
  } catch (error) {
    console.error('Error reading campaigns:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to read campaigns' },
      { status: 500 }
    )
  }
}





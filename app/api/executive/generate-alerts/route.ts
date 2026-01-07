import { NextResponse } from 'next/server'
import { generateExecutiveAlerts } from '@/lib/executive-alerts-generator'

export async function POST() {
  try {
    const alerts = await generateExecutiveAlerts()
    return NextResponse.json({ alerts })
  } catch (error) {
    console.error('Error in generate-alerts API:', error)
    return NextResponse.json(
      { error: 'Failed to generate alerts' },
      { status: 500 }
    )
  }
}

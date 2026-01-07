import { NextResponse } from 'next/server'
import { generateExecutiveActionItems } from '@/lib/executive-action-items-generator'

export async function POST() {
  try {
    const actionItems = await generateExecutiveActionItems()
    return NextResponse.json({ actionItems })
  } catch (error) {
    console.error('Error in generate-action-items API:', error)
    return NextResponse.json(
      { error: 'Failed to generate action items' },
      { status: 500 }
    )
  }
}

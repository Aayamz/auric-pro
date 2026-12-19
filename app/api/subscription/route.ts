import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    plan: 'pro',
    status: 'active',
    current_period_end: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    demo: true,
  })
}

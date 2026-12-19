import { NextRequest, NextResponse } from 'next/server'
import { DEMO_RISK_PROFILE } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json(DEMO_RISK_PROFILE)
}

export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  return NextResponse.json({ ...DEMO_RISK_PROFILE, ...body, demo: true })
}

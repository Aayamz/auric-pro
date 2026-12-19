import { NextRequest, NextResponse } from 'next/server'
import { DEMO_USER } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json({
    display_name: DEMO_USER.display_name,
    timezone: DEMO_USER.timezone,
    email: DEMO_USER.email,
    demo: true,
  })
}

export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  return NextResponse.json({
    display_name: body?.display_name ?? DEMO_USER.display_name,
    timezone: body?.timezone ?? DEMO_USER.timezone,
    demo: true,
  })
}

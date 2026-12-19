import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ action: string }> }
) {
  const { action } = await context.params
  if (action === 'status') {
    return NextResponse.json({ running: false, demo: true })
  }
  return NextResponse.json({ ok: true, action, demo: true })
}

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ action: string }> }
) {
  const { action } = await context.params
  return NextResponse.json({
    ok: true,
    action,
    running: action === 'start',
    demo: true,
  })
}

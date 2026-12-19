import { NextRequest, NextResponse } from 'next/server'

export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  return NextResponse.json({
    ok: true,
    active_strategy: body?.strategy_name || 'order_block_reversal',
  })
}

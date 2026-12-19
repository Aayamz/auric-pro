import { NextRequest, NextResponse } from 'next/server'
import { DEMO_TRADES } from '@/lib/demo-data'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get('pair')
  const strategy = searchParams.get('strategy')

  const trades = DEMO_TRADES.filter((t) => {
    if (pair && t.pair !== pair) return false
    if (strategy && t.strategy !== strategy) return false
    return true
  })

  return NextResponse.json({ trades, total: trades.length })
}

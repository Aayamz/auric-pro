import { NextRequest, NextResponse } from 'next/server'
import { DEMO_SIGNALS } from '@/lib/demo-data'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get('pair')
  const strategy = searchParams.get('strategy')
  const status = searchParams.get('status')

  const signals = DEMO_SIGNALS.filter((s) => {
    if (pair && s.pair !== pair) return false
    if (strategy && s.strategy !== strategy) return false
    if (status && s.status !== status) return false
    return true
  })

  return NextResponse.json(signals)
}

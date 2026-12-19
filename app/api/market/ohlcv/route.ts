import { NextRequest, NextResponse } from 'next/server'
import { generateDemoOhlcv } from '@/lib/demo-data'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get('pair') || 'XAUUSD'
  const tf = searchParams.get('tf') || 'M15'
  const bars = Math.min(500, Math.max(20, Number(searchParams.get('bars')) || 200))
  return NextResponse.json(generateDemoOhlcv(pair, tf, bars))
}

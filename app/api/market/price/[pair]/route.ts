import { NextRequest, NextResponse } from 'next/server'
import { getDemoPrice } from '@/lib/demo-data'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ pair: string }> }
) {
  const { pair } = await context.params
  return NextResponse.json(getDemoPrice(pair || 'XAUUSD'))
}

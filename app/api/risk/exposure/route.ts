import { NextResponse } from 'next/server'
import { DEMO_OPEN_POSITIONS } from '@/lib/demo-data'

export async function GET() {
  const floating = DEMO_OPEN_POSITIONS.reduce((sum, p) => sum + p.profit, 0)
  return NextResponse.json({
    score: 28,
    daily_pnl: Number((floating + 141.4).toFixed(2)),
    open_risk_pct: 1.4,
    drawdown: 1.8,
    drawdown_pct: 1.8,
    open_positions: DEMO_OPEN_POSITIONS.length,
    demo: true,
  })
}

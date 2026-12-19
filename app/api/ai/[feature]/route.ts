import { NextResponse } from 'next/server'
import { callGemini } from '@/lib/gemini'
import { DEMO_BASE_PRICES, DEMO_OPEN_POSITIONS } from '@/lib/demo-data'

const UNAVAILABLE_MSG = 'The advisor is temporarily unavailable.'

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim()
  return Boolean(key && key !== 'placeholder' && key !== 'your_gemini_api_key_here')
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ feature: string }> }
) {
  const { feature } = await params

  if (feature === 'status') {
    return NextResponse.json({ available: hasValidGeminiKey() })
  }

  if (feature === 'regime') {
    return NextResponse.json({ regime: 'ranging', sample: true })
  }

  if (feature === 'context') {
    const { searchParams } = new URL(request.url)
    const selectedPair = searchParams.get('selectedPair') || 'XAUUSD'
    const base = DEMO_BASE_PRICES[selectedPair] ?? DEMO_BASE_PRICES.XAUUSD
    const floating = DEMO_OPEN_POSITIONS.reduce((sum, p) => sum + p.profit, 0)

    return NextResponse.json({
      selectedPair,
      price: base.bid,
      activeStrategy: 'order_block_reversal',
      openPositionsCount: DEMO_OPEN_POSITIONS.length,
      dailyPnl: Number((floating + 141.4).toFixed(2)),
      regime: 'ranging',
      rsi: 48.2,
      atr: selectedPair === 'XAUUSD' ? 3.2 : 0.0012,
      sample: true,
    })
  }

  return NextResponse.json({ error: 'Not Found' }, { status: 404 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ feature: string }> }
) {
  const { feature } = await params

  try {
    const body = await request.json()

    if (!hasValidGeminiKey()) {
      return NextResponse.json({ error: UNAVAILABLE_MSG }, { status: 503 })
    }

    if (feature === 'analyze-backtest') {
      const results = body.results || {}
      const prompt = `Analyze this simulated random-walk backtest in under 100 words:
Strategy: ${results.strategy}
Net Profit: $${results.net_pnl}
Win Rate: ${results.win_rate}%
Profit Factor: ${results.profit_factor}
Max Drawdown: ${results.max_drawdown_pct}%
Total Trades: ${results.total_trades}`

      const text = await callGemini(prompt, false, 200)
      return NextResponse.json({ analysis: text })
    }

    if (feature === 'build-strategy') {
      const description = body.description || ''
      const prompt = `Generate a JSON strategy configuration based on this description: "${description}"
Format your response ONLY as a JSON object matching this structure:
{
  "htf": "H4" or "H1" or "M30",
  "ltf": "M15" or "M5" or "M1",
  "swing_length": number between 5 and 50,
  "ob_enabled": boolean,
  "fvg_enabled": boolean,
  "liquidity_enabled": boolean,
  "sessions": array containing subsets of ["London", "New York", "Asia"],
  "min_rr": float between 0.5 and 5.0,
  "trailing_start_rr": float,
  "break_even_after_rr": float,
  "tp_levels": [{"rr": float, "close_pct": integer}]
}`

      const text = await callGemini(prompt, true, 300)
      const config = JSON.parse(text)
      return NextResponse.json({
        name: 'ai_custom_strategy',
        preview: 'AI-Custom Strategy Profile',
        config,
      })
    }
  } catch {
    return NextResponse.json({ error: UNAVAILABLE_MSG }, { status: 503 })
  }

  return NextResponse.json({ error: 'Not Found' }, { status: 404 })
}

import { NextResponse } from 'next/server'
import { callGeminiChat } from '@/lib/gemini'

const UNAVAILABLE_MSG = 'The advisor is temporarily unavailable.'

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim()
  return Boolean(key && key !== 'placeholder' && key !== 'your_gemini_api_key_here')
}

export async function POST(request: Request) {
  try {
    let { messages, message, context } = await request.json()

    if (!messages) {
      if (message) {
        messages = [{ role: 'user', content: message }]
      } else {
        return NextResponse.json({ error: UNAVAILABLE_MSG }, { status: 400 })
      }
    }

    if (!hasValidGeminiKey()) {
      return NextResponse.json({ error: UNAVAILABLE_MSG }, { status: 503 })
    }

    const activeStrategy = context?.activeStrategy || 'Order Block Reversal'
    const openPositionsCount = context?.openPositionsCount ?? 2
    const dailyPnl = context?.dailyPnl ?? 141.4
    const regime = context?.regime || 'ranging'

    const systemPrompt = `You are AURIC PRO's trading analyst assistant. Demo context:
- Pair: ${context?.selectedPair || 'XAUUSD'}
- Active strategy: ${activeStrategy}
- Open simulated positions: ${openPositionsCount}
- Today's simulated P&L: $${dailyPnl}
- Regime: ${regime}

Respond concisely (under 120 words) using $ for XAUUSD prices and R:R notation. Always treat the data as simulated demo data.`

    const reply = await callGeminiChat(messages, systemPrompt, 400)
    return NextResponse.json({ reply })
  } catch {
    // Intentionally swallow provider details so raw error JSON or status codes never reach the UI
    return NextResponse.json({ error: UNAVAILABLE_MSG }, { status: 503 })
  }
}

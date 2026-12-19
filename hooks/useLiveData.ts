import { useEffect, useCallback } from 'react'
import { useStore } from '@/store'
import { DEMO_BASE_PRICES, getDemoPrice } from '@/lib/demo-data'

export interface TradeResult {
  type: 'trade_opened' | 'trade_error' | 'trade_closed'
  ticket?: number
  pair?: string
  direction?: string
  lots?: number
  open_price?: number
  message?: string
}

/**
 * Self-contained simulated live feed for the public demo.
 * Drives gentle random-walk ticks from DEMO_BASE_PRICES via setInterval
 * into the Zustand store — no WebSocket, no Redis, no MT5 bridge.
 */
export function useLiveData() {
  const { setPrice, setPositions, setBalance, setEquity } = useStore()

  useEffect(() => {
    // Seed canonical prices immediately so header, chart, and scalper agree on frame 0
    Object.keys(DEMO_BASE_PRICES).forEach((pair) => {
      setPrice(pair, getDemoPrice(pair))
    })

    const intervalId = setInterval(() => {
      const state = useStore.getState()
      const nextPrices: Record<string, { bid: number; ask: number }> = {}

      Object.entries(DEMO_BASE_PRICES).forEach(([pair, meta]) => {
        const current = state.prices[pair]?.bid ?? meta.bid
        const step = meta.bid > 100 ? 0.35 : 0.00012
        const rawNext = current + (Math.random() - 0.5) * step
        // Keep simulated price gently tethered near the canonical base price
        const maxDrift = meta.bid > 100 ? 6.0 : 0.004
        const clamped = Math.max(meta.bid - maxDrift, Math.min(meta.bid + maxDrift, rawNext))
        const bid = Number(clamped.toFixed(meta.decimals))
        const ask = Number((bid + meta.spread).toFixed(meta.decimals))
        nextPrices[pair] = { bid, ask }

        setPrice(pair, {
          pair,
          bid,
          ask,
          spread: meta.spread,
          time: Date.now(),
        })
      })

      // Update floating P&L on open demo positions so the dashboard feels alive
      if (state.positions.length > 0) {
        let floatingPnl = 0
        const updatedPositions = state.positions.map((pos) => {
          const tick = nextPrices[pos.symbol]
          if (!tick) {
            floatingPnl += pos.profit
            return pos
          }
          const currentPrice = tick.bid
          const diff =
            pos.type === 'BUY' ? currentPrice - pos.open_price : pos.open_price - currentPrice
          const multiplier = pos.symbol === 'XAUUSD' ? pos.volume * 100 : pos.volume * 100000
          const profit = Number((diff * multiplier).toFixed(2))
          const pips = Number((pos.symbol === 'XAUUSD' ? diff * 10 : diff * 10000).toFixed(1))
          floatingPnl += profit
          return { ...pos, current_price: currentPrice, profit, pips }
        })
        setPositions(updatedPositions)
        setEquity(Number((state.balance + floatingPnl).toFixed(2)))
      }
    }, 2500)

    return () => clearInterval(intervalId)
  }, [setPrice, setPositions, setBalance, setEquity])

  const openTrade = useCallback(
    async (params: Record<string, unknown>): Promise<TradeResult> => {
      const state = useStore.getState()
      const pair = String(params.pair || state.selectedPair || 'XAUUSD')
      const direction = String(params.direction || 'BUY')
      const lots = Number(params.lots) || 0.05
      const openPrice = state.prices[pair]?.bid ?? getDemoPrice(pair).bid
      const ticket = Math.floor(500200 + Math.random() * 799)

      state.setPositions([
        {
          ticket,
          symbol: pair,
          type: direction,
          volume: lots,
          open_price: openPrice,
          current_price: openPrice,
          profit: 0,
          pips: 0,
        },
        ...state.positions,
      ])

      return {
        type: 'trade_opened',
        ticket,
        pair,
        direction,
        lots,
        open_price: openPrice,
        message: `Simulated ${direction} ${lots} ${pair} @ ${openPrice} (demo only)`,
      }
    },
    []
  )

  const closeTrade = useCallback((ticket: number) => {
    const state = useStore.getState()
    const target = state.positions.find((p) => p.ticket === ticket)
    state.setPositions(state.positions.filter((p) => p.ticket !== ticket))
    if (target) {
      const nextBalance = Number((state.balance + target.profit).toFixed(2))
      state.setBalance(nextBalance)
      state.setEquity(nextBalance)
    }
  }, [])

  const modifyTrade = useCallback(
    (_params: { ticket: number; sl?: number; tp1?: number; tp2?: number; tp3?: number }) => {
      // Demo-only no-op on simulated positions
    },
    []
  )

  const haltTrading = useCallback(() => {
    const state = useStore.getState()
    state.setPositions([])
    state.setBotRunning(false)
    state.setEquity(state.balance)
  }, [])

  return { openTrade, closeTrade, modifyTrade, haltTrading }
}

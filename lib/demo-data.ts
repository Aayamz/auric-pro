import type {
  BacktestResult,
  MTPosition,
  RiskProfile,
  Signal,
  Trade,
} from '@/store'

export const DEMO_USER = {
  id: 'demo-user-0000-0000-0000-000000000001',
  email: 'demo@example.com',
  display_name: 'Demo Trader',
  timezone: 'Asia/Kolkata',
}

/**
 * Single canonical base price source for the entire demo.
 * Chart, header, scalper, open positions, signals, and AI commentary all derive from this.
 */
export const DEMO_BASE_PRICES: Record<string, { bid: number; spread: number; decimals: number }> = {
  XAUUSD: { bid: 3320.4, spread: 0.35, decimals: 2 },
  EURUSD: { bid: 1.0842, spread: 0.00012, decimals: 5 },
  GBPUSD: { bid: 1.2715, spread: 0.00018, decimals: 5 },
  USDJPY: { bid: 154.28, spread: 0.015, decimals: 3 },
}

export function getPairDecimals(pair?: string): number {
  const key = (pair || 'XAUUSD').toUpperCase()
  if (DEMO_BASE_PRICES[key]) return DEMO_BASE_PRICES[key].decimals
  if (key.includes('JPY')) return 3
  if (key.startsWith('XAU') || key.startsWith('XAG')) return 2
  return 5
}

export function formatPairPrice(price: number | undefined | null, pair?: string): string {
  if (price === undefined || price === null || Number.isNaN(price)) return '—'
  return price.toFixed(getPairDecimals(pair))
}

export function getDemoPrice(pair: string) {
  const meta = DEMO_BASE_PRICES[pair] ?? DEMO_BASE_PRICES.XAUUSD
  return {
    pair,
    bid: meta.bid,
    ask: Number((meta.bid + meta.spread).toFixed(meta.decimals)),
    spread: meta.spread,
    time: Date.now(),
  }
}

/** Deterministic PRNG (Mulberry32) so demo data is identical on every load. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const DEMO_STRATEGIES = [
  {
    name: 'order_block_reversal',
    display_name: 'Order Block Reversal',
    mode: 'SWING',
    description: 'Identifies higher-timeframe institutional supply and demand blocks aligned with lower-timeframe structure shifts.',
    win_rate: 62.5,
    avg_rr: 2.1,
    is_active: true,
    config: {
      htf: 'H4',
      ltf: 'M15',
      swing_length: 20,
      ob_enabled: true,
      fvg_enabled: true,
      liquidity_enabled: true,
      sessions: ['London', 'New York'],
      min_rr: 1.8,
      trailing_start_rr: 1.2,
      break_even_after_rr: 0.8,
      tp_levels: [
        { rr: 1.0, close_pct: 30 },
        { rr: 2.0, close_pct: 40 },
        { rr: 3.0, close_pct: 30 },
      ],
    },
  },
  {
    name: 'liquidity_sweep',
    display_name: 'Liquidity Sweep',
    mode: 'SCALP',
    description: 'Looks for stop hunts beyond recent session highs or lows followed by rapid displacement back into range.',
    win_rate: 58.3,
    avg_rr: 1.9,
    is_active: false,
    config: {
      htf: 'H1',
      ltf: 'M5',
      swing_length: 14,
      ob_enabled: true,
      fvg_enabled: true,
      liquidity_enabled: true,
      sessions: ['London', 'New York'],
      min_rr: 1.5,
      trailing_start_rr: 1.0,
      break_even_after_rr: 0.7,
      tp_levels: [
        { rr: 1.0, close_pct: 40 },
        { rr: 2.0, close_pct: 60 },
      ],
    },
  },
  {
    name: 'fvg_scalper',
    display_name: 'FVG Scalper',
    mode: 'SCALP',
    description: 'Trades partial fills into M5/M15 fair value gaps created during London and New York momentum impulses.',
    win_rate: 55.0,
    avg_rr: 1.7,
    is_active: false,
    config: {
      htf: 'H1',
      ltf: 'M5',
      swing_length: 12,
      ob_enabled: false,
      fvg_enabled: true,
      liquidity_enabled: false,
      sessions: ['London', 'New York'],
      min_rr: 1.5,
      trailing_start_rr: 1.0,
      break_even_after_rr: 0.75,
      tp_levels: [
        { rr: 1.0, close_pct: 50 },
        { rr: 2.0, close_pct: 50 },
      ],
    },
  },
  {
    name: 'ema_crossover',
    display_name: 'EMA Crossover',
    mode: 'INTRADAY',
    description: 'Trend-following crossover using fast/slow moving averages with ATR-based protective stops.',
    win_rate: 51.2,
    avg_rr: 1.8,
    is_active: false,
    config: {
      htf: 'H4',
      ltf: 'M15',
      swing_length: 21,
      ob_enabled: false,
      fvg_enabled: false,
      liquidity_enabled: false,
      sessions: ['Asia', 'London', 'New York'],
      min_rr: 1.6,
      trailing_start_rr: 1.2,
      break_even_after_rr: 1.0,
      tp_levels: [
        { rr: 1.5, close_pct: 50 },
        { rr: 2.5, close_pct: 50 },
      ],
    },
  },
]

export const DEMO_RISK_PROFILE: RiskProfile = {
  risk_pct: 1.0,
  daily_loss_limit_pct: 3.5,
  max_drawdown_pct: 10.0,
  max_concurrent_positions: 3,
  max_lot_size: 0.25,
  trailing_start_rr: 1.0,
  break_even_after_rr: 0.8,
  tp_levels: [
    { rr: 1, close_pct: 30 },
    { rr: 2, close_pct: 40 },
    { rr: 3, close_pct: 30 },
  ],
}

export const DEMO_INITIAL_BALANCE = 10000

const RAW_TRADES: Array<{
  dayOffset: number
  pair: string
  direction: 'BUY' | 'SELL'
  lots: number
  open: number
  close: number
  pnlUsd: number
  pnlR: number
  strategy: string
  session: string
}> = [
  { dayOffset: 84, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3268.2, close: 3279.6, pnlUsd: 114.0, pnlR: 1.9, strategy: 'order_block_reversal', session: 'London' },
  { dayOffset: 80, pair: 'XAUUSD', direction: 'SELL', lots: 0.04, open: 3284.5, close: 3291.0, pnlUsd: -52.0, pnlR: -0.9, strategy: 'fvg_scalper', session: 'New York' },
  { dayOffset: 76, pair: 'EURUSD', direction: 'BUY', lots: 0.1, open: 1.0785, close: 1.0819, pnlUsd: 34.0, pnlR: 1.1, strategy: 'ema_crossover', session: 'London' },
  { dayOffset: 72, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3271.0, close: 3286.4, pnlUsd: 154.0, pnlR: 2.3, strategy: 'order_block_reversal', session: 'New York' },
  { dayOffset: 68, pair: 'XAUUSD', direction: 'SELL', lots: 0.05, open: 3292.8, close: 3282.3, pnlUsd: 105.0, pnlR: 1.6, strategy: 'liquidity_sweep', session: 'London' },
  { dayOffset: 63, pair: 'GBPUSD', direction: 'SELL', lots: 0.1, open: 1.2762, close: 1.279, pnlUsd: -28.0, pnlR: -0.8, strategy: 'ema_crossover', session: 'Asia' },
  { dayOffset: 59, pair: 'XAUUSD', direction: 'BUY', lots: 0.06, open: 3278.4, close: 3271.2, pnlUsd: -86.4, pnlR: -1.0, strategy: 'fvg_scalper', session: 'London' },
  { dayOffset: 55, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3281.0, close: 3295.5, pnlUsd: 145.0, pnlR: 2.1, strategy: 'order_block_reversal', session: 'New York' },
  { dayOffset: 51, pair: 'EURUSD', direction: 'SELL', lots: 0.1, open: 1.0865, close: 1.0821, pnlUsd: 44.0, pnlR: 1.4, strategy: 'liquidity_sweep', session: 'London' },
  { dayOffset: 47, pair: 'XAUUSD', direction: 'SELL', lots: 0.05, open: 3304.2, close: 3293.0, pnlUsd: 112.0, pnlR: 1.7, strategy: 'order_block_reversal', session: 'London' },
  { dayOffset: 42, pair: 'XAUUSD', direction: 'BUY', lots: 0.04, open: 3290.6, close: 3283.4, pnlUsd: -57.6, pnlR: -1.0, strategy: 'fvg_scalper', session: 'New York' },
  { dayOffset: 38, pair: 'XAUUSD', direction: 'BUY', lots: 0.06, open: 3294.1, close: 3311.3, pnlUsd: 206.4, pnlR: 2.6, strategy: 'order_block_reversal', session: 'New York' },
  { dayOffset: 34, pair: 'GBPUSD', direction: 'BUY', lots: 0.1, open: 1.266, close: 1.2704, pnlUsd: 44.0, pnlR: 1.2, strategy: 'ema_crossover', session: 'London' },
  { dayOffset: 29, pair: 'XAUUSD', direction: 'SELL', lots: 0.05, open: 3318.0, close: 3326.5, pnlUsd: -85.0, pnlR: -1.0, strategy: 'liquidity_sweep', session: 'Asia' },
  { dayOffset: 26, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3299.2, close: 3312.8, pnlUsd: 136.0, pnlR: 2.0, strategy: 'order_block_reversal', session: 'London' },
  { dayOffset: 22, pair: 'EURUSD', direction: 'BUY', lots: 0.1, open: 1.0802, close: 1.0781, pnlUsd: -21.0, pnlR: -0.7, strategy: 'ema_crossover', session: 'London' },
  { dayOffset: 19, pair: 'XAUUSD', direction: 'SELL', lots: 0.05, open: 3324.6, close: 3311.9, pnlUsd: 127.0, pnlR: 1.9, strategy: 'fvg_scalper', session: 'New York' },
  { dayOffset: 16, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3308.4, close: 3321.0, pnlUsd: 126.0, pnlR: 1.8, strategy: 'order_block_reversal', session: 'London' },
  { dayOffset: 14, pair: 'GBPUSD', direction: 'SELL', lots: 0.1, open: 1.2748, close: 1.2706, pnlUsd: 42.0, pnlR: 1.3, strategy: 'liquidity_sweep', session: 'London' },
  { dayOffset: 11, pair: 'XAUUSD', direction: 'BUY', lots: 0.04, open: 3315.2, close: 3307.9, pnlUsd: -58.4, pnlR: -0.9, strategy: 'fvg_scalper', session: 'New York' },
  { dayOffset: 9, pair: 'XAUUSD', direction: 'SELL', lots: 0.05, open: 3328.9, close: 3314.2, pnlUsd: 147.0, pnlR: 2.2, strategy: 'liquidity_sweep', session: 'London' },
  { dayOffset: 7, pair: 'EURUSD', direction: 'BUY', lots: 0.1, open: 1.0815, close: 1.0849, pnlUsd: 34.0, pnlR: 1.1, strategy: 'ema_crossover', session: 'London' },
  { dayOffset: 5, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3310.5, close: 3322.1, pnlUsd: 116.0, pnlR: 1.7, strategy: 'order_block_reversal', session: 'New York' },
  { dayOffset: 3, pair: 'XAUUSD', direction: 'SELL', lots: 0.05, open: 3327.0, close: 3333.2, pnlUsd: -62.0, pnlR: -1.0, strategy: 'fvg_scalper', session: 'London' },
  { dayOffset: 2, pair: 'XAUUSD', direction: 'BUY', lots: 0.05, open: 3312.8, close: 3323.9, pnlUsd: 111.0, pnlR: 1.6, strategy: 'order_block_reversal', session: 'London' },
  { dayOffset: 1, pair: 'XAUUSD', direction: 'BUY', lots: 0.04, open: 3316.4, close: 3320.2, pnlUsd: 30.4, pnlR: 0.6, strategy: 'liquidity_sweep', session: 'New York' },
]

// Anchored deterministically to 2026-12-19T12:00:00Z so every load is identical
const ANCHOR_MS = Date.UTC(2026, 11, 19, 12, 0, 0)

export const DEMO_TRADES: Trade[] = RAW_TRADES.map((t, i) => {
  const openedAt = new Date(ANCHOR_MS - t.dayOffset * 86_400_000)
  const closedAt = new Date(openedAt.getTime() + (90 + (i % 4) * 35) * 60_000)
  return {
    id: `demo-tr-${String(i + 1).padStart(3, '0')}`,
    user_id: DEMO_USER.id,
    pair: t.pair,
    direction: t.direction,
    lots: t.lots,
    open_price: t.open,
    close_price: t.close,
    pnl_usd: t.pnlUsd,
    pnl_r: t.pnlR,
    strategy: t.strategy,
    session: t.session,
    status: 'CLOSED',
    opened_at: openedAt.toISOString(),
    closed_at: closedAt.toISOString(),
  }
})

export const DEMO_OPEN_POSITIONS: MTPosition[] = [
  {
    ticket: 500101,
    symbol: 'XAUUSD',
    type: 'BUY',
    volume: 0.05,
    open_price: 3314.8,
    current_price: DEMO_BASE_PRICES.XAUUSD.bid,
    profit: Number(((DEMO_BASE_PRICES.XAUUSD.bid - 3314.8) * 5).toFixed(2)),
    pips: Number(((DEMO_BASE_PRICES.XAUUSD.bid - 3314.8) * 10).toFixed(1)),
  },
  {
    ticket: 500102,
    symbol: 'EURUSD',
    type: 'SELL',
    volume: 0.1,
    open_price: 1.0854,
    current_price: DEMO_BASE_PRICES.EURUSD.bid,
    profit: Number(((1.0854 - DEMO_BASE_PRICES.EURUSD.bid) * 10000).toFixed(2)),
    pips: Number(((1.0854 - DEMO_BASE_PRICES.EURUSD.bid) * 10000).toFixed(1)),
  },
]

export const DEMO_SIGNALS: Signal[] = [
  {
    id: 'demo-sig-001',
    user_id: DEMO_USER.id,
    pair: 'XAUUSD',
    direction: 'BUY',
    strategy: 'order_block_reversal',
    timeframe: 'M15',
    confidence: 82,
    entry_price: 3319.5,
    sl_price: 3311.5,
    tp_levels: [
      { rr: 1, price: 3327.5 },
      { rr: 2, price: 3335.5 },
      { rr: 3, price: 3343.5 },
    ],
    ai_explanation: 'Sample setup: M15 bullish order block aligns with H4 upward drift near $3,319.50. Risk is defined below the recent swing low at $3,311.50.',
    status: 'LIVE',
    created_at: new Date(ANCHOR_MS - 12 * 60_000).toISOString(),
  },
  {
    id: 'demo-sig-002',
    user_id: DEMO_USER.id,
    pair: 'EURUSD',
    direction: 'SELL',
    strategy: 'liquidity_sweep',
    timeframe: 'M15',
    confidence: 74,
    entry_price: 1.0851,
    sl_price: 1.0872,
    tp_levels: [
      { rr: 1, price: 1.083 },
      { rr: 2, price: 1.0809 },
    ],
    ai_explanation: 'Sample setup: Prior session high swept with immediate rejection candle back inside range.',
    status: 'LIVE',
    created_at: new Date(ANCHOR_MS - 38 * 60_000).toISOString(),
  },
  {
    id: 'demo-sig-003',
    user_id: DEMO_USER.id,
    pair: 'XAUUSD',
    direction: 'SELL',
    strategy: 'fvg_scalper',
    timeframe: 'M5',
    confidence: 69,
    entry_price: 3326.8,
    sl_price: 3333.2,
    tp_levels: [
      { rr: 1, price: 3320.4 },
      { rr: 2, price: 3314.0 },
    ],
    ai_explanation: 'Sample setup: Retest into an unfilled bearish fair value gap during London overlap.',
    status: 'EXECUTED',
    created_at: new Date(ANCHOR_MS - 3 * 3_600_000).toISOString(),
  },
  {
    id: 'demo-sig-004',
    user_id: DEMO_USER.id,
    pair: 'GBPUSD',
    direction: 'BUY',
    strategy: 'ema_crossover',
    timeframe: 'H1',
    confidence: 71,
    entry_price: 1.2695,
    sl_price: 1.2662,
    tp_levels: [
      { rr: 1.5, price: 1.2745 },
      { rr: 2.5, price: 1.2778 },
    ],
    ai_explanation: 'Sample setup: Fast EMA crossed above slow EMA after holding higher-low support.',
    status: 'EXECUTED',
    created_at: new Date(ANCHOR_MS - 7 * 3_600_000).toISOString(),
  },
  {
    id: 'demo-sig-005',
    user_id: DEMO_USER.id,
    pair: 'XAUUSD',
    direction: 'BUY',
    strategy: 'order_block_reversal',
    timeframe: 'M15',
    confidence: 85,
    entry_price: 3312.8,
    sl_price: 3305.8,
    tp_levels: [
      { rr: 1, price: 3319.8 },
      { rr: 2, price: 3326.8 },
    ],
    ai_explanation: 'Sample setup: Demand block held on second test; reached TP2 prior to pullback.',
    status: 'TP2_HIT',
    created_at: new Date(ANCHOR_MS - 26 * 3_600_000).toISOString(),
  },
  {
    id: 'demo-sig-006',
    user_id: DEMO_USER.id,
    pair: 'XAUUSD',
    direction: 'SELL',
    strategy: 'fvg_scalper',
    timeframe: 'M15',
    confidence: 63,
    entry_price: 3327.0,
    sl_price: 3333.2,
    tp_levels: [
      { rr: 1, price: 3320.8 },
      { rr: 2, price: 3314.6 },
    ],
    ai_explanation: 'Sample setup: Counter-trend scalp stopped out on breakout continuation.',
    status: 'SL_HIT',
    created_at: new Date(ANCHOR_MS - 52 * 3_600_000).toISOString(),
  },
  {
    id: 'demo-sig-007',
    user_id: DEMO_USER.id,
    pair: 'EURUSD',
    direction: 'BUY',
    strategy: 'ema_crossover',
    timeframe: 'H1',
    confidence: 76,
    entry_price: 1.0815,
    sl_price: 1.0785,
    tp_levels: [
      { rr: 1.5, price: 1.086 },
    ],
    ai_explanation: 'Sample setup: Clean London-open trend continuation setup.',
    status: 'TP2_HIT',
    created_at: new Date(ANCHOR_MS - 78 * 3_600_000).toISOString(),
  },
  {
    id: 'demo-sig-008',
    user_id: DEMO_USER.id,
    pair: 'XAUUSD',
    direction: 'SELL',
    strategy: 'liquidity_sweep',
    timeframe: 'M15',
    confidence: 79,
    entry_price: 3328.9,
    sl_price: 3335.6,
    tp_levels: [
      { rr: 1, price: 3322.2 },
      { rr: 2, price: 3315.5 },
    ],
    ai_explanation: 'Sample setup: Rejected round-number liquidity zone near $3,330 before rotating lower.',
    status: 'TP2_HIT',
    created_at: new Date(ANCHOR_MS - 110 * 3_600_000).toISOString(),
  },
]

export const DEMO_COMMENTARY: string[] = [
  `XAUUSD (sample feed) trading near $${DEMO_BASE_PRICES.XAUUSD.bid.toFixed(2)} — watch the $3,312–$3,328 intraday range.`,
  'Simulated order flow shows balanced participation near the M15 demand zone.',
  `EURUSD (sample feed) holding near ${DEMO_BASE_PRICES.EURUSD.bid.toFixed(4)} with modest spread.`,
  'All figures, prices, and trade records shown in this workspace are synthetic sample data.',
]

export function getDemoPortfolioStats() {
  const closed = DEMO_TRADES
  const totalPnl = closed.reduce((sum, t) => sum + (t.pnl_usd ?? 0), 0)
  const wins = closed.filter((t) => (t.pnl_usd ?? 0) > 0)
  const winRate = closed.length ? (wins.length / closed.length) * 100 : 0
  const avgRr = closed.length
    ? closed.reduce((sum, t) => sum + (t.pnl_r ?? 0), 0) / closed.length
    : 0

  const byDay = new Map<string, number>()
  closed.forEach((t) => {
    const day = t.opened_at.slice(0, 10)
    byDay.set(day, (byDay.get(day) ?? 0) + (t.pnl_usd ?? 0))
  })
  const bestDay = Math.max(0, ...byDay.values())

  return {
    total_pnl: Number(totalPnl.toFixed(2)),
    win_rate: Number(winRate.toFixed(1)),
    avg_rr: Number(avgRr.toFixed(2)),
    total_trades: closed.length,
    best_day: Number(bestDay.toFixed(2)),
    balance: Number((DEMO_INITIAL_BALANCE + totalPnl).toFixed(2)),
  }
}

export function getDemoEquityCurve() {
  const sorted = [...DEMO_TRADES].sort(
    (a, b) => new Date(a.opened_at).getTime() - new Date(b.opened_at).getTime()
  )
  let equity = DEMO_INITIAL_BALANCE
  return sorted.map((t) => {
    equity += t.pnl_usd ?? 0
    return { ts: t.closed_at || t.opened_at, equity: Number(equity.toFixed(2)) }
  })
}

export function generateDemoOhlcv(pair: string, timeframe = 'M15', bars = 200) {
  const meta = DEMO_BASE_PRICES[pair] ?? DEMO_BASE_PRICES.XAUUSD
  const stepSeconds =
    timeframe === 'M1'
      ? 60
      : timeframe === 'M5'
      ? 300
      : timeframe === 'H1'
      ? 3600
      : timeframe === 'H4'
      ? 14400
      : 900

  const rand = mulberry32(
    pair.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 0) + stepSeconds
  )

  const volatility = meta.bid > 100 ? 3.2 : 0.0012
  const series: Array<{
    time: number
    open: number
    high: number
    low: number
    close: number
    volume: number
  }> = []

  // Build backwards from canonical base price so the last candle ALWAYS matches the header
  let currentClose = meta.bid
  const endTime = Math.floor(ANCHOR_MS / 1000 / stepSeconds) * stepSeconds

  for (let i = 0; i < bars; i++) {
    const time = endTime - i * stepSeconds
    const delta = (rand() - 0.49) * volatility
    const open = currentClose - delta
    const wickUp = rand() * volatility * 0.65
    const wickDown = rand() * volatility * 0.65
    const high = Math.max(open, currentClose) + wickUp
    const low = Math.min(open, currentClose) - wickDown

    series.push({
      time,
      open: Number(open.toFixed(meta.decimals)),
      high: Number(high.toFixed(meta.decimals)),
      low: Number(low.toFixed(meta.decimals)),
      close: Number(currentClose.toFixed(meta.decimals)),
      volume: Math.floor(120 + rand() * 480),
    })

    currentClose = open
  }

  return series.reverse()
}

export function runDemoBacktest(params: {
  pair?: string
  tf?: string
  strategy?: string
  date_from?: string
  date_to?: string
  initial_balance?: number
  risk_pct?: number
}): BacktestResult {
  const initialBalance = Number(params.initial_balance) || 10000
  const riskPct = Number(params.risk_pct) || 1.0
  const strategy = params.strategy || 'order_block_reversal'
  const pair = params.pair || 'XAUUSD'
  const tf = params.tf || 'M15'

  const seed = (strategy + pair + tf).split('').reduce((a, c) => a + c.charCodeAt(0) * 17, 42)
  const rand = mulberry32(seed)

  let equity = initialBalance
  let peak = initialBalance
  let maxDd = 0
  let wins = 0
  let grossWin = 0
  let grossLoss = 0
  const totalTrades = 40
  const curve: { ts: number; equity: number }[] = []
  const startSec = Math.floor((ANCHOR_MS - 30 * 86_400_000) / 1000)

  for (let i = 0; i < totalTrades; i++) {
    const riskUsd = equity * (riskPct / 100)
    const isWin = rand() > 0.43
    const pnl = isWin ? riskUsd * (1.2 + rand() * 1.4) : -riskUsd * (0.7 + rand() * 0.4)
    equity += pnl
    if (isWin) {
      wins++
      grossWin += pnl
    } else {
      grossLoss += Math.abs(pnl)
    }
    if (equity > peak) peak = equity
    const dd = peak > 0 ? ((peak - equity) / peak) * 100 : 0
    if (dd > maxDd) maxDd = dd
    curve.push({
      ts: startSec + i * Math.floor((30 * 86_400) / totalTrades),
      equity: Number(equity.toFixed(2)),
    })
  }

  return {
    id: `demo-bt-${seed}`,
    strategy,
    pair,
    timeframe: tf,
    date_from: params.date_from || '2026-11-19',
    date_to: params.date_to || '2026-12-19',
    initial_balance: initialBalance,
    final_balance: Number(equity.toFixed(2)),
    net_pnl: Number((equity - initialBalance).toFixed(2)),
    win_rate: Number(((wins / totalTrades) * 100).toFixed(1)),
    profit_factor: Number((grossLoss > 0 ? grossWin / grossLoss : 2.0).toFixed(2)),
    max_drawdown_pct: Number(maxDd.toFixed(2)),
    total_trades: totalTrades,
    config_snapshot: {},
    equity_curve: curve,
    trade_log: [],
    ai_analysis: `Simulated random-walk run for ${strategy.replaceAll('_', ' ')} on ${pair} (${tf}). These metrics are illustrative demo outputs only and do not reflect live or historical broker execution.`,
  }
}

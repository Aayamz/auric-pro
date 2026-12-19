# AURIC PRO — Interactive Trading Demo

A self-contained Next.js 16 demo workspace showcasing a gold and FX trading interface on deterministic sample data. No Python backend, MetaTrader 5 bridge, Redis instance, or WebSocket server is required.

> **Demo notice:** All prices, signals, open positions, trade history, and backtest curves are synthetic sample data generated deterministically in [`lib/demo-data.ts`](./lib/demo-data.ts). No live broker is connected and no real orders are placed.

## What's Inside

- **Dashboard (`/app/dashboard`)**: Interactive TradingView Lightweight candlestick charts across timeframes (`M1`, `M5`, `M15`, `H1`, `H4`), toggleable overlays, sample signal feed, and simulated open positions.
- **Portfolio (`/app/portfolio`)**: 26 seeded closed trades across ~3 months with equity progression curve, daily P&L calendar, pair/strategy filters, and CSV export.
- **Signals (`/app/signals`)**: 8 seeded sample setups across `XAUUSD`, `EURUSD`, and `GBPUSD` with pair-accurate decimal formatting and detail drawer.
- **Strategies (`/app/strategies`)**: Strategy cards with sample metrics, active strategy switcher, and parameter configuration modal.
- **Scalper Mode (`/app/scalper`)**: Single-screen console with simulated bid/ask ticks driven by `setInterval` into Zustand.
- **Backtester (`/app/backtester`)**: Deterministic random-walk equity simulation (not historical tick data).
- **Risk Controls (`/app/risk`)**: Exposure gauge, seeded daily P&L and drawdown metrics, limit sliders, and a simulated halt toggle.
- **Settings (`/app/settings`)**: Demo profile, notification preferences, sample plan switcher, and workspace reset.

## Stack

- Next.js 16 (App Router) & React 19
- TypeScript & Tailwind CSS v4
- Zustand & TanStack React Query
- TradingView Lightweight Charts & Recharts

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and click **Open Demo Cockpit**.

## Optional Environment Variables

None are required to run or deploy the demo. See `.env.example` for optional `GEMINI_API_KEY` (when unset or invalid, the AI Advisor hides itself from navigation and returns a plain unavailability message instead of provider errors).

## Separate Private Services

The legacy `backend/`, `bridge/`, and `server.ts` files are excluded from this repository.

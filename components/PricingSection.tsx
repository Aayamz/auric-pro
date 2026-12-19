'use client'

import Link from 'next/link'

interface RoadmapItem {
  phase: string
  title: string
  description: string
  items: string[]
}

const ROADMAP: RoadmapItem[] = [
  {
    phase: 'Available Now',
    title: 'Interactive Demo',
    description: 'Everything you can explore today right in the browser with no account required.',
    items: [
      'Deterministic 26-trade sample portfolio and equity curve',
      'Interactive XAUUSD, EURUSD, and GBPUSD candlestick charts',
      'Simulated price ticks, open position P&L, and scalper console',
      'Sample signal feed and random-walk backtester',
      'Risk control sliders and simulated halt switch',
    ],
  },
  {
    phase: 'Planned',
    title: 'Live Broker Integration',
    description: 'What would be connected when pairing this interface with a real trading account.',
    items: [
      'Authenticated server-side broker execution gateway',
      'Real-time order routing with position reconciliation',
      'Encrypted credential vault with zero plaintext storage',
      'Historical tick data storage for true backtesting',
    ],
  },
  {
    phase: 'Future Exploration',
    title: 'Multi-Account & Alerts',
    description: 'Ideas under consideration once live broker connectivity exists.',
    items: [
      'Per-account risk limits and daily loss enforcement',
      'Webhook and Telegram notifications for fills and alerts',
      'Custom strategy evaluation pipeline',
      'Exportable tax and audit-ready PDF statements',
    ],
  },
]

interface PricingSectionProps {
  isLoggedIn?: boolean
}

export function PricingSection(_props: PricingSectionProps) {
  return (
    <section
      id="roadmap"
      className="border-t border-hairline bg-canvas-soft py-[96px] select-none relative overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-xl">
        <div className="text-center mb-[56px]">
          <span className="font-mono text-[10px] text-body-text uppercase tracking-widest block mb-xs">
            ROADMAP
          </span>
          <h2 className="font-sans text-[32px] font-semibold text-ink tracking-tight leading-[40px] tracking-[-1.28px]">
            What works today, and what comes next.
          </h2>
          <p className="font-sans text-[16px] text-body-text max-w-[520px] mx-auto mt-xs">
            This repository is a self-contained demo on sample data. No pricing plans, live broker connections, or VPS nodes are active here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
          {ROADMAP.map((stage, idx) => (
            <div
              key={stage.phase}
              className={`flex flex-col justify-between rounded-lg p-xl border transition-all ${
                idx === 0
                  ? 'bg-canvas text-ink border-primary shadow-level-3'
                  : 'bg-canvas text-ink border-hairline shadow-level-2'
              }`}
            >
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-mute block mb-xs">
                  {stage.phase}
                </span>
                <h3 className="font-sans text-[20px] font-semibold text-ink mb-xs">
                  {stage.title}
                </h3>
                <p className="font-sans text-[14px] text-body-text leading-relaxed mb-lg">
                  {stage.description}
                </p>

                <ul className="space-y-xs border-t border-hairline pt-md">
                  {stage.items.map((item) => (
                    <li key={item} className="font-sans text-[13px] text-body-text flex items-start gap-xs">
                      <span className="mt-[6px] w-[5px] h-[5px] rounded-full bg-ink/50 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {idx === 0 && (
                <Link
                  href="/app/dashboard"
                  className="mt-xl block w-full text-center px-lg py-xs font-sans text-button-md bg-primary text-on-primary rounded-pill hover:opacity-90 transition-opacity font-medium"
                >
                  Open Demo Cockpit
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

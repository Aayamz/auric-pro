'use client'

import { useState } from 'react'

const SNIPPETS = {
  'sample-output.log': {
    lang: 'sample output',
    highlight: (
      <>
        <span className="text-mute"># Sample output — deterministic demo feed (no live broker)</span>{"\n\n"}
        <span className="text-on-primary/40">&gt;</span> <span className="text-[#f5a623]">XAUUSD</span> BID: 3320.40 ASK: 3320.75{"\n"}
        <span className="text-on-primary/40">&gt;</span> Sample signal: <span className="text-link">BUY</span> (<span className="text-link">82%</span> confidence){"\n"}
        <span className="text-on-primary/40">&gt;</span> Zone: <span className="text-violet">M15 Demand Block</span> (illustrative){"\n\n"}
        <span className="text-mute"># Simulated position preview</span>{"\n"}
        <span className="text-on-primary/40">&gt;</span> Demo entry: 3319.50 | Lots: <span className="text-cyan">0.05</span>{"\n"}
        <span className="text-on-primary/40">&gt;</span> SL: <span className="text-error">3311.50</span> | TP1: <span className="text-link">3327.50</span> | TP2: <span className="text-link">3335.50</span>{"\n"}
        <span className="text-on-primary/40">&gt;</span> Mode: <span className="text-mute">Simulated (demo only)</span>
      </>
    ),
  },
  'demo-data.ts': {
    lang: 'typescript',
    highlight: (
      <>
        <span className="text-mute">// Canonical base prices shared across chart, header, and signals</span>{"\n"}
        <span className="text-violet">export const</span> <span className="text-cyan">DEMO_BASE_PRICES</span> = {"{\n"}
        {"  XAUUSD: { bid: "}<span className="text-[#f5a623]">3320.40</span>{", spread: "}<span className="text-[#f5a623]">0.35</span>{", decimals: "}<span className="text-[#f5a623]">2</span>{" },\n"}
        {"  EURUSD: { bid: "}<span className="text-[#f5a623]">1.08420</span>{", spread: "}<span className="text-[#f5a623]">0.00012</span>{", decimals: "}<span className="text-[#f5a623]">5</span>{" },\n"}
        {"  GBPUSD: { bid: "}<span className="text-[#f5a623]">1.27150</span>{", spread: "}<span className="text-[#f5a623]">0.00018</span>{", decimals: "}<span className="text-[#f5a623]">5</span>{" },\n"}
        {"  USDJPY: { bid: "}<span className="text-[#f5a623]">154.280</span>{", spread: "}<span className="text-[#f5a623]">0.015</span>{", decimals: "}<span className="text-[#f5a623]">3</span>{" },\n"}
        {"}"}
      </>
    ),
  },
}

type TabName = keyof typeof SNIPPETS

export function InteractiveCodeMockup() {
  const [activeTab, setActiveTab] = useState<TabName>('sample-output.log')

  return (
    <div className="bg-primary rounded-md p-lg shadow-level-4 overflow-hidden border border-white/5 flex flex-col min-h-[300px]">
      {/* Window Controls and Tab Header */}
      <div className="flex items-center justify-between mb-sm pb-xs border-b border-white/5 shrink-0 select-none">
        <div className="flex items-center gap-xs">
          <div className="w-[10px] h-[10px] rounded-full bg-error/80" />
          <div className="w-[10px] h-[10px] rounded-full bg-warning/80" />
          <div className="w-[10px] h-[10px] rounded-full bg-success/80" />
        </div>

        <div className="flex gap-xxs">
          {(Object.keys(SNIPPETS) as TabName[]).map((tab) => {
            const isActive = activeTab === tab
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-sm py-xxs rounded-sm font-mono text-[10px] transition-all cursor-pointer ${
                  isActive
                    ? 'bg-canvas-soft-2 text-ink font-semibold'
                    : 'text-on-primary/40 hover:text-on-primary/80 hover:bg-white/5'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </div>

        <span className="font-mono text-[9px] text-on-primary/40 hidden sm:inline uppercase">
          {SNIPPETS[activeTab].lang}
        </span>
      </div>

      {/* Editor Pane */}
      <div className="flex-1 font-mono text-code overflow-x-auto leading-relaxed select-text mt-xs">
        <pre className="text-on-primary/90 text-left">
          <code>{SNIPPETS[activeTab].highlight}</code>
        </pre>
      </div>
    </div>
  )
}

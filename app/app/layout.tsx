'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useStore } from '@/store'
import { useLiveData } from '@/hooks/useLiveData'
import { ToastProvider } from '@/components/Toast'
import { DEMO_COMMENTARY, DEMO_USER } from '@/lib/demo-data'
import {
  LayoutDashboard,
  Radio,
  Sliders,
  TrendingUp,
  History,
  HelpCircle,
  ShieldAlert,
  Settings,
  LogOut,
  Zap,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react'

const NAV_ITEMS = [
  { href: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/signals', label: 'Signals', icon: Radio },
  { href: '/app/strategies', label: 'Strategies', icon: Sliders },
  { href: '/app/scalper', label: 'Scalper Mode', icon: Zap },
  { href: '/app/portfolio', label: 'Portfolio', icon: History },
  { href: '/app/backtester', label: 'Backtester', icon: TrendingUp },
  { href: '/app/ai-advisor', label: 'AI Advisor', icon: HelpCircle },
  { href: '/app/risk', label: 'Risk Controls', icon: ShieldAlert },
  { href: '/app/settings', label: 'Settings', icon: Settings },
]

function DemoBanner() {
  return (
    <div className="bg-canvas-soft-2 border-b border-hairline px-md py-[6px] flex items-center justify-center gap-xs text-center shrink-0">
      <span className="w-[6px] h-[6px] rounded-full bg-[#f5a623] shrink-0" aria-hidden="true" />
      <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-body-text">
        Demo data, no live broker
      </span>
    </div>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  // Drive simulated live prices & open position P&L into zustand store via setInterval
  useLiveData()

  const {
    prices,
    selectedPair,
    botRunning,
    activeStrategy,
    user: storeUser,
    subscription,
    setUser,
    setBotRunning,
    theme,
    setTheme,
  } = useStore()

  const [commentary, setCommentary] = React.useState<string[]>(DEMO_COMMENTARY)
  const [aiAvailable, setAiAvailable] = React.useState(false)

  const navItems = React.useMemo(
    () => (aiAvailable ? NAV_ITEMS : NAV_ITEMS.filter((item) => item.href !== '/app/ai-advisor')),
    [aiAvailable]
  )

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)
    try {
      localStorage.setItem('theme', nextTheme)
    } catch {}
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  useEffect(() => {
    try {
      const savedTheme = (localStorage.getItem('theme') || 'light') as 'light' | 'dark'
      setTheme(savedTheme)
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    } catch {}

    if (!storeUser) {
      setUser({ id: DEMO_USER.id, email: DEMO_USER.email })
    }

    fetch('/api/ai/commentary')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.commentary) && data.commentary.length > 0) {
          setCommentary(data.commentary)
        }
      })
      .catch(() => {})

    fetch('/api/ai/status')
      .then((res) => res.json())
      .then((data) => {
        setAiAvailable(Boolean(data?.available))
      })
      .catch(() => setAiAvailable(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setTheme, setUser])

  const handleExitDemo = () => {
    router.push('/')
  }

  const activeBid = prices[selectedPair]?.bid
  const decimals = selectedPair === 'XAUUSD' ? 2 : 5

  // Minimal layout for full-screen scalper page (keeps persistent demo banner)
  const isScalperPage = pathname === '/app/scalper'
  if (isScalperPage) {
    return (
      <ToastProvider>
        <div className="flex-1 flex flex-col min-h-screen bg-canvas-soft-2">
          <DemoBanner />
          {children}
        </div>
      </ToastProvider>
    )
  }

  return (
    <ToastProvider>
      {/* Sidebar mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <div className="flex-1 flex min-h-screen bg-canvas-soft relative">
        {/* 1. Left Sidebar Navigation */}
        <aside
          className={`w-[240px] bg-canvas border-r border-hairline flex flex-col justify-between shrink-0 fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 md:relative md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            {/* Logo Brand Header */}
            <div className="h-[64px] border-b border-hairline flex items-center justify-between px-lg">
              <Link href="/" className="flex items-center">
                <span className="font-sans text-display-sm font-semibold tracking-tight text-ink">
                  AURIC PRO
                </span>
                <span className="ml-xxs font-mono text-[9px] text-mute border border-hairline px-xxs py-[2px] rounded-md">
                  DEMO
                </span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-xs text-body-text hover:text-ink md:hidden"
                title="Close menu"
              >
                <X className="w-sm h-sm" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="p-sm space-y-[2px]">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-sm px-md py-xs rounded-sm transition-colors text-body-sm relative ${
                      isActive
                        ? 'bg-canvas-soft-2 text-ink font-medium'
                        : 'text-body-text hover:bg-canvas-soft-2 hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-[6px] bottom-[6px] w-[3px] bg-primary rounded-r-sm" />
                    )}
                    <Icon className="w-sm h-sm shrink-0" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-sm border-t border-hairline space-y-xs">
            <div className="px-md py-xs">
              <span className="block text-caption text-mute truncate">
                {storeUser?.email || DEMO_USER.email}
              </span>
              <span className="font-mono text-[9px] text-mute uppercase tracking-wider mt-xxs inline-block">
                {subscription?.plan ? `${subscription.plan.toUpperCase()} · SAMPLE` : 'DEMO WORKSPACE'}
              </span>
            </div>
            <button
              onClick={handleExitDemo}
              className="w-full flex items-center gap-sm px-md py-xs rounded-sm text-body-text hover:bg-canvas-soft-2 hover:text-ink text-body-sm transition-colors"
            >
              <LogOut className="w-sm h-sm shrink-0" />
              Back to Landing
            </button>
          </div>
        </aside>

        {/* 2. Main Content & Top Header Panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Persistent Demo Banner on every /app/* screen */}
          <DemoBanner />

          {/* Upper Dashboard Header */}
          <header className="h-[64px] bg-canvas border-b border-hairline flex items-center justify-between px-md md:px-xl shrink-0">
            <div className="flex items-center gap-sm min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-xs -ml-xs mr-xxs md:hidden text-body-text hover:text-ink shrink-0"
                title="Open menu"
              >
                <Menu className="w-sm h-sm" />
              </button>

              <div className="flex items-center gap-xs overflow-x-auto no-scrollbar py-xxs">
                {/* Canonical simulated price indicator (matches chart) */}
                <div className="flex items-center gap-xs px-xs sm:px-sm py-[4px] border border-hairline rounded-pill bg-canvas-soft shadow-level-2 shrink-0">
                  <span className="w-xs h-xs rounded-full inline-block bg-[#f5a623]" />
                  <span className="font-mono text-[10px] text-body-text uppercase font-semibold">
                    {selectedPair}: {activeBid ? activeBid.toFixed(decimals) : '—'} (SIM)
                  </span>
                </div>

                {/* Simulated Algo Loop */}
                <div className="flex items-center gap-xs px-xs sm:px-sm py-[4px] border border-hairline rounded-pill bg-canvas-soft shadow-level-2 shrink-0">
                  <span
                    className={`w-xs h-xs rounded-full inline-block ${
                      botRunning ? 'bg-success animate-pulse' : 'bg-mute'
                    }`}
                  />
                  <span className="font-mono text-[10px] text-body-text uppercase font-semibold">
                    SIM: {botRunning ? 'ACTIVE' : 'IDLE'}
                  </span>
                </div>

                {/* Current Active Strategy */}
                <div className="hidden sm:flex items-center gap-xs px-xs sm:px-sm py-[4px] border border-hairline rounded-pill bg-canvas-soft shadow-level-2 shrink-0">
                  <span className="font-mono text-[10px] text-body-text uppercase font-semibold">
                    STRAT: {activeStrategy.replaceAll('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-sm shrink-0">
              <button
                onClick={toggleTheme}
                className="p-[6px] text-body-text hover:text-ink rounded-sm border border-hairline bg-canvas hover:bg-canvas-soft-2 transition-colors shrink-0 cursor-pointer"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <Sun className="w-sm h-sm" /> : <Moon className="w-sm h-sm" />}
              </button>
              <button
                onClick={() => setBotRunning(!botRunning)}
                className={`px-sm py-xs font-sans text-button-md font-medium rounded-sm border transition-colors ${
                  botRunning
                    ? 'bg-canvas border-hairline text-ink hover:bg-canvas-soft'
                    : 'bg-primary border-primary text-on-primary hover:opacity-90'
                }`}
              >
                {botRunning ? 'Stop Sim' : 'Start Sim'}
              </button>
            </div>
          </header>

          {/* Inner Content Area */}
          <main className="flex-1 overflow-y-auto p-md md:p-xl relative">{children}</main>

          {/* 3. Bottom Scrolling AI Commentary Ticker */}
          <footer className="h-[36px] bg-[#0f172a] dark:bg-black border-t border-hairline flex items-center overflow-hidden shrink-0">
            <div className="font-mono text-caption-mono text-white px-lg bg-black border-r border-hairline shrink-0 h-full flex items-center uppercase tracking-wider font-semibold">
              Market Notes
            </div>
            <div className="flex-1 relative overflow-hidden flex items-center">
              <div className="animate-marquee whitespace-nowrap text-caption-mono font-mono pl-md text-zinc-300">
                {commentary.join(' | ')}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </ToastProvider>
  )
}

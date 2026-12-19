'use client'

import React, { useState } from 'react'
import { useStore } from '@/store'
import { useToast, ToastProvider } from '@/components/Toast'
import { DEMO_USER } from '@/lib/demo-data'
import { Settings, Bell, CreditCard, Trash2, Save, Loader2 } from 'lucide-react'

type TabId = 'account' | 'notifications' | 'billing' | 'danger'

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'account', label: 'Account', icon: Settings },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'danger', label: 'Demo Controls', icon: Trash2 },
]

function SectionCard({
  title,
  children,
  action,
}: {
  title: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="bg-canvas border border-hairline rounded-md p-lg shadow-level-2 space-y-md">
      <div className="flex justify-between items-center border-b border-hairline pb-xs">
        <h4 className="font-sans text-body-md font-semibold text-ink">{title}</h4>
        {action}
      </div>
      {children}
    </div>
  )
}

function FieldRow({
  label,
  children,
  sub,
}: {
  label: string
  children: React.ReactNode
  sub?: string
}) {
  return (
    <div>
      <label className="block font-mono text-caption-mono text-mute mb-xxs">{label}</label>
      {children}
      {sub && <p className="font-sans text-[10px] text-mute mt-xxs">{sub}</p>}
    </div>
  )
}

function SaveButton({ onClick, saving }: { onClick: () => void; saving: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="flex items-center gap-xxs bg-primary text-on-primary font-sans text-button-md font-medium px-md h-[36px] rounded-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
    >
      {saving ? <Loader2 className="w-xxs h-xxs animate-spin" /> : <Save className="w-xxs h-xxs" />}
      {saving ? 'Saving…' : 'Save'}
    </button>
  )
}

export default function SettingsPage() {
  return (
    <ToastProvider>
      <SettingsContent />
    </ToastProvider>
  )
}

function SettingsContent() {
  const { user: storeUser, subscription, setSubscription } = useStore()
  const { addToast } = useToast()
  const [tab, setTab] = useState<TabId>('account')
  const [saving, setSaving] = useState(false)

  const [displayName, setDisplayName] = useState(DEMO_USER.display_name)
  const [timezone, setTimezone] = useState(DEMO_USER.timezone)
  const [notifSettings, setNotifSettings] = useState({
    signal_generated: true,
    trade_executed: true,
    daily_pnl: true,
    halt_triggered: true,
    ai_insights: false,
  })
  const [plan, setPlan] = useState<'free' | 'pro' | 'elite'>(subscription?.plan || 'pro')

  const saveAccount = async () => {
    setSaving(true)
    try {
      await fetch('/api/settings/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: displayName, timezone }),
      })
      addToast({ type: 'success', title: 'Saved', message: 'Demo profile preferences updated.' })
    } finally {
      setSaving(false)
    }
  }

  const saveNotifications = async () => {
    setSaving(true)
    try {
      await new Promise((r) => setTimeout(r, 250))
      addToast({ type: 'success', title: 'Saved', message: 'Demo notification preferences updated.' })
    } finally {
      setSaving(false)
    }
  }

  const selectDemoPlan = (nextPlan: 'free' | 'pro' | 'elite') => {
    setPlan(nextPlan)
    setSubscription({
      plan: nextPlan,
      status: 'active',
      current_period_end: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    })
    addToast({
      type: 'success',
      title: 'Demo Plan Switched',
      message: `Viewing workspace as ${nextPlan.toUpperCase()} tier (no charge).`,
    })
  }

  return (
    <div className="space-y-lg">
      <div>
        <h2 className="font-sans text-display-lg font-semibold text-ink tracking-tight">Settings</h2>
        <p className="font-sans text-body-sm text-body-text mt-xxs">
          Manage demo profile preferences, notifications, and sample plan tier. No broker credentials are collected in this demo.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-xxs border-b border-hairline overflow-x-auto no-scrollbar">
        {TABS.map((t) => {
          const Icon = t.icon
          const isActive = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-xs px-md py-sm font-sans text-body-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-primary text-ink'
                  : 'border-transparent text-body-text hover:text-ink'
              }`}
            >
              <Icon className="w-sm h-sm" />
              {t.label}
            </button>
          )
        })}
      </div>

      {tab === 'account' && (
        <SectionCard title="Demo Profile" action={<SaveButton onClick={saveAccount} saving={saving} />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <FieldRow label="EMAIL">
              <input
                type="email"
                value={storeUser?.email || DEMO_USER.email}
                disabled
                className="w-full form-input bg-canvas-soft text-mute cursor-not-allowed"
              />
            </FieldRow>
            <FieldRow label="DISPLAY NAME">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full form-input bg-canvas focus:outline-none"
              />
            </FieldRow>
            <FieldRow label="TIMEZONE">
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full form-input bg-canvas focus:outline-none"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
              </select>
            </FieldRow>
          </div>
        </SectionCard>
      )}

      {tab === 'notifications' && (
        <SectionCard
          title="Notification Preferences (Demo)"
          action={<SaveButton onClick={saveNotifications} saving={saving} />}
        >
          <div className="space-y-sm">
            {[
              { key: 'signal_generated', label: 'Sample signal generated' },
              { key: 'trade_executed', label: 'Simulated order executed' },
              { key: 'daily_pnl', label: 'Daily P&L summary' },
              { key: 'halt_triggered', label: 'Risk halt triggered' },
              { key: 'ai_insights', label: 'AI market notes' },
            ].map((item) => {
              const k = item.key as keyof typeof notifSettings
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-sm border border-hairline rounded-sm bg-canvas-soft cursor-pointer"
                >
                  <span className="font-sans text-body-sm text-ink">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={notifSettings[k]}
                    onChange={(e) =>
                      setNotifSettings((prev) => ({ ...prev, [k]: e.target.checked }))
                    }
                    className="rounded border-hairline text-primary focus:ring-0"
                  />
                </label>
              )
            })}
          </div>
        </SectionCard>
      )}

      {tab === 'billing' && (
        <SectionCard title="Sample Plan Tier">
          <p className="font-sans text-caption text-body-text">
            Switch between tiers to preview plan states. Billing is disabled in this public demo.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {[
              { id: 'free' as const, name: 'Free', price: '$0/mo' },
              { id: 'pro' as const, name: 'Pro', price: '$49/mo' },
              { id: 'elite' as const, name: 'Elite', price: '$99/mo' },
            ].map((tier) => (
              <button
                key={tier.id}
                onClick={() => selectDemoPlan(tier.id)}
                className={`p-md rounded-md border text-left transition-colors ${
                  plan === tier.id
                    ? 'border-primary bg-canvas-soft-2'
                    : 'border-hairline bg-canvas hover:bg-canvas-soft'
                }`}
              >
                <span className="font-mono text-[10px] uppercase text-mute block">{tier.name}</span>
                <span className="font-sans text-display-sm font-semibold text-ink mt-xxs block">
                  {tier.price}
                </span>
              </button>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'danger' && (
        <SectionCard title="Reset Demo State">
          <p className="font-sans text-body-sm text-body-text">
            Reloading the page resets all simulated positions, prices, and trades back to the deterministic demo seed.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-md h-[36px] rounded-sm border border-hairline bg-canvas hover:bg-canvas-soft text-ink font-sans text-button-md font-medium transition-colors"
          >
            Reload Demo Workspace
          </button>
        </SectionCard>
      )}
    </div>
  )
}

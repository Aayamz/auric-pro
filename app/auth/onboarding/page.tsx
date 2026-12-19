import Link from 'next/link'

export default function OnboardingPage() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center bg-canvas-soft px-lg py-3xl">
      <div className="w-full max-w-[460px] bg-canvas border border-hairline p-xl rounded-lg shadow-level-4 text-center space-y-md">
        <span className="inline-block font-mono text-[10px] uppercase tracking-wider text-mute border border-hairline px-xs py-[2px] rounded-full">
          Public Demo
        </span>
        <h1 className="font-sans text-display-sm font-semibold text-ink tracking-tight">
          No account setup required
        </h1>
        <p className="font-sans text-body-sm text-body-text leading-relaxed">
          AURIC PRO runs as a self-contained demo on deterministic sample data. Jump straight into the dashboard to explore charts, signals, portfolio analytics, and risk controls.
        </p>
        <Link
          href="/app/dashboard"
          className="inline-flex items-center justify-center w-full bg-primary text-on-primary font-sans text-button-md font-medium h-[40px] rounded-sm hover:opacity-90 transition-opacity"
        >
          Open Demo Dashboard
        </Link>
      </div>
    </div>
  )
}

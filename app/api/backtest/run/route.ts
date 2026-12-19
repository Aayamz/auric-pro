import { NextRequest, NextResponse } from 'next/server'
import { runDemoBacktest } from '@/lib/demo-data'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const result = runDemoBacktest(body)
  return NextResponse.json({
    job_id: result.id,
    status: 'complete',
    progress: 100,
    result,
  })
}

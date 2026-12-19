import { NextRequest, NextResponse } from 'next/server'
import { runDemoBacktest } from '@/lib/demo-data'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await context.params
  const result = runDemoBacktest({})
  return NextResponse.json({
    job_id: jobId,
    status: 'complete',
    progress: 100,
    result,
  })
}

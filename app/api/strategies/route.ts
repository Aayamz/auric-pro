import { NextResponse } from 'next/server'
import { DEMO_STRATEGIES } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json(DEMO_STRATEGIES)
}

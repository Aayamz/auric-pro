import { NextResponse } from 'next/server'
import { DEMO_COMMENTARY } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json({ commentary: DEMO_COMMENTARY })
}

import { NextResponse } from 'next/server'
import { getDemoEquityCurve } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json(getDemoEquityCurve())
}

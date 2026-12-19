import { NextResponse } from 'next/server'
import { getDemoPortfolioStats } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json(getDemoPortfolioStats())
}

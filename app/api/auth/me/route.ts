import { NextResponse } from 'next/server'
import { DEMO_USER } from '@/lib/demo-data'

export async function GET() {
  return NextResponse.json({
    id: DEMO_USER.id,
    email: DEMO_USER.email,
    display_name: DEMO_USER.display_name,
    demo: true,
  })
}

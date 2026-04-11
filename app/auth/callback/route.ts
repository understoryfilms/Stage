import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
 
export async function GET(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin
  return NextResponse.redirect(`${baseUrl}/board`)
}
 

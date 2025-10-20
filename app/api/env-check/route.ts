import { NextResponse } from "next/server"

export async function GET() {
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'NEXTAUTH_SECRET',
    'NEXTAUTH_URL',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET'
  ]

  const envStatus = requiredEnvVars.map(envVar => ({
    name: envVar,
    status: process.env[envVar] ? 'SET' : 'NOT SET',
    value: process.env[envVar] ? process.env[envVar]?.substring(0, 10) + '...' : 'undefined'
  }))

  const allSet = envStatus.every(env => env.status === 'SET')

  return NextResponse.json({
    status: allSet ? 'success' : 'error',
    message: allSet ? 'All environment variables are set' : 'Some environment variables are missing',
    environment: process.env.NODE_ENV,
    variables: envStatus,
    timestamp: new Date().toISOString()
  })
}

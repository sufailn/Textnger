// Check if all required environment variables are set
const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET'
]

console.log('🔍 Checking environment variables...')
console.log('=====================================')

let allSet = true
requiredEnvVars.forEach(envVar => {
  const value = process.env[envVar]
  if (value) {
    console.log(`✅ ${envVar}: ${value.substring(0, 20)}...`)
  } else {
    console.log(`❌ ${envVar}: NOT SET`)
    allSet = false
  }
})

console.log('=====================================')
if (allSet) {
  console.log('🎉 All environment variables are set!')
} else {
  console.log('⚠️  Some environment variables are missing!')
  console.log('For local development:')
  console.log('- Copy ENV_LOCAL_EXAMPLE to .env.local and fill the values')
  console.log('- Restart your terminal after creating .env.local')
  console.log('- Run: npm run dev (or: npm run env-check to re-verify)')
  console.log('For Vercel deployment:')
  console.log('- Open Project Settings → Environment Variables')
  console.log('- Add all missing variables and redeploy')
}

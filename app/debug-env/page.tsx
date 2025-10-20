"use client"

import { useEffect, useState } from "react"

export default function DebugEnvPage() {
  const [envStatus, setEnvStatus] = useState<any>({})

  useEffect(() => {
    const checkEnv = async () => {
      try {
        const response = await fetch('/api/env-check')
        const data = await response.json()
        setEnvStatus(data)
      } catch (error) {
        setEnvStatus({ error: 'Failed to fetch environment status' })
      }
    }
    checkEnv()
  }, [])

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Environment Variables Debug</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-gray-100 rounded">
          <h2 className="font-semibold mb-2">Environment Status:</h2>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(envStatus, null, 2)}
          </pre>
        </div>

        <div className="p-4 bg-blue-50 rounded">
          <h3 className="font-semibold mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Create a file called <code>.env.local</code> in your project root</li>
            <li>Add your Supabase and Google OAuth credentials</li>
            <li>Restart the development server</li>
            <li>Check this page again</li>
          </ol>
        </div>

        <div className="p-4 bg-yellow-50 rounded">
          <h3 className="font-semibold mb-2">Required Environment Variables:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li><code>NEXT_PUBLIC_SUPABASE_URL</code></li>
            <li><code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code></li>
            <li><code>SUPABASE_SERVICE_ROLE_KEY</code></li>
            <li><code>NEXTAUTH_SECRET</code></li>
            <li><code>NEXTAUTH_URL=http://localhost:3000</code></li>
            <li><code>GOOGLE_CLIENT_ID</code></li>
            <li><code>GOOGLE_CLIENT_SECRET</code></li>
          </ul>
        </div>
      </div>
    </div>
  )
}

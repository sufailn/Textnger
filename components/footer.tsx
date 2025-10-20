"use client"

import { useSession } from "next-auth/react"

export function Footer() {
  const { data: session } = useSession()
  const currentYear = new Date().getFullYear()

  if (!session) {
    return null
  }

  return (
    <footer className="border-t bg-card/50 backdrop-blur-sm">
      <div className="container max-w-4xl mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-md flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <span className="font-medium">Textenger</span>
          </div>
          <div className="text-center sm:text-right">
            <p>&copy; {currentYear} Textenger. All rights reserved.</p>
            <p className="text-xs mt-1">Real-time messaging made simple</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

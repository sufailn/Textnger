"use client"

import { SessionProvider } from "next-auth/react"

export function SimpleProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  )
}

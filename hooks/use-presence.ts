"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"

export function usePresence() {
  const { data: session } = useSession()

  useEffect(() => {
    if (!session?.user?.id) return

    // Send heartbeat every 30 seconds
    const interval = setInterval(async () => {
      try {
        await fetch("/api/presence/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      } catch (error) {
        console.error("Failed to send heartbeat:", error)
      }
    }, 30000)

    // Send initial heartbeat
    fetch("/api/presence/heartbeat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }).catch(console.error)

    return () => clearInterval(interval)
  }, [session?.user?.id])
}

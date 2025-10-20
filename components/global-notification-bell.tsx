"use client"

import { useSession } from "next-auth/react"
import { NotificationDropdown } from "./notification-dropdown"

export function GlobalNotificationBell() {
  const { data: session } = useSession()

  // Only show on authenticated pages
  if (!session?.user) {
    return null
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <NotificationDropdown />
    </div>
  )
}

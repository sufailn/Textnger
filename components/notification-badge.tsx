"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Badge } from "@/components/ui/badge"
import { IoNotifications } from "react-icons/io5"

interface NotificationBadgeProps {
  chatId?: string
  className?: string
}

export function NotificationBadge({ chatId, className = "" }: NotificationBadgeProps) {
  const { data: session } = useSession()
  const [unreadCount, setUnreadCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!session?.user?.id) return

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(async (permission) => {
        if (permission === 'granted') {
          // Play sound when permission is granted
          const { playPermissionGrantedSound } = await import('@/lib/notification-sound')
          playPermissionGrantedSound()
        }
      })
    }

    // Check for unread messages
    const checkUnreadMessages = async () => {
      try {
        const response = await fetch(`/api/notifications/unread${chatId ? `?chatId=${chatId}` : ''}`)
        if (response.ok) {
          const data = await response.json()
          const count = typeof data === 'number' ? data : (data.count || 0)
          setUnreadCount(count)
          setIsVisible(count > 0)
        }
      } catch (error) {
        console.error('Error checking unread messages:', error)
      }
    }

    // Check immediately
    checkUnreadMessages()

    // Check every 5 seconds for more responsive updates
    const interval = setInterval(checkUnreadMessages, 5000)

    // Also check when window regains focus
    const handleFocus = () => checkUnreadMessages()
    window.addEventListener('focus', handleFocus)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
    }
  }, [session?.user?.id, chatId])

  // Show browser notification for new messages
  useEffect(() => {
    if (unreadCount > 0 && 'Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification('Textenger', {
        body: `You have ${unreadCount} new message${unreadCount > 1 ? 's' : ''}`,
        icon: '/icons/textenger.png',
        badge: '/icons/textenger.png',
        tag: 'textenger-message',
        requireInteraction: false,
      })

      // Auto-close after 5 seconds
      setTimeout(() => notification.close(), 5000)
    }
  }, [unreadCount])

  if (!isVisible) return null

  return (
    <div className={`relative ${className}`}>
      <IoNotifications className="h-6 w-6 text-muted-foreground" />
      <Badge 
        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs font-bold animate-pulse bg-green-500 text-white"
      >
        {unreadCount > 99 ? '99+' : unreadCount}
      </Badge>
    </div>
  )
}

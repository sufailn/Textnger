"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { IoNotifications, IoChatbubbles, IoTime, IoPerson } from "react-icons/io5"
import { playMessageNotificationSound } from "@/lib/notification-sound"

interface NotificationMessage {
  id: string
  content: string
  created_at: string
  sender: {
    id: string
    name: string
    username: string
    image: string | null
  }
  chat_id: string
}

interface NotificationData {
  chatId: string
  chatName: string
  lastMessage: NotificationMessage
  unreadCount: number
}

export function NotificationDropdown() {
  const { data: session } = useSession()
  const router = useRouter()
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [totalUnread, setTotalUnread] = useState(0)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const previousUnreadCount = useRef<number>(0)

  const fetchNotifications = async () => {
    if (!session?.user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null) // Clear previous errors
      
      // Use the new notifications API with timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout
      
      const response = await fetch('/api/notifications/messages', {
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      if (!response.ok) {
        const errorText = `Failed to load (${response.status})`
        console.error('Failed to fetch notifications:', response.status, response.statusText)
        setError(errorText)
        setLoading(false)
        return
      }
      
      const notificationData = await response.json()
      
      // Handle error response
      if (notificationData.error) {
        console.error('Notification API error:', notificationData.error)
        setError('Failed to load notifications')
        setLoading(false)
        return
      }
      
      // Transform the data to match our interface
      const transformedData: NotificationData[] = (notificationData || []).map((notif: any) => ({
        chatId: notif.chatId,
        chatName: notif.chatName,
        lastMessage: notif.lastMessage,
        unreadCount: notif.unreadCount
      }))

      const newTotalUnread = transformedData.reduce((sum, notif) => sum + notif.unreadCount, 0)
      
      // Play sound if unread count increased (new notification arrived)
      if (newTotalUnread > previousUnreadCount.current && previousUnreadCount.current > 0) {
        playMessageNotificationSound()
      }
      
      previousUnreadCount.current = newTotalUnread
      setNotifications(transformedData)
      setTotalUnread(newTotalUnread)
    } catch (error: any) {
      console.error('Error fetching notifications:', error)
      
      // Handle different error types
      if (error.name === 'AbortError') {
        setError('Request timeout - Please try again')
      } else if (!navigator.onLine) {
        setError('No internet connection')
      } else {
        setError('Network error')
      }
      
      // Set empty notifications on error
      setNotifications([])
      setTotalUnread(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchNotifications()
      
      // Refresh every 10 seconds
      const interval = setInterval(fetchNotifications, 10000)
      return () => clearInterval(interval)
    }
  }, [session?.user?.id])

  // Removed auto-clear - notifications only clear when user clicks on them

  const handleNotificationClick = async (chatId: string) => {
    // Mark as read
    try {
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId })
      })
      
      // Remove this notification from the list immediately
      setNotifications(prev => prev.filter(notif => notif.chatId !== chatId))
      setTotalUnread(prev => {
        const removedNotif = notifications.find(notif => notif.chatId === chatId)
        return prev - (removedNotif?.unreadCount || 0)
      })
    } catch (error) {
      console.error('Error marking as read:', error)
    }
    
    // Navigate to chat
    router.push(`/chat/${chatId}`)
    setOpen(false)
  }

  const handleMarkAllAsRead = async () => {
    try {
      // Mark all notifications as read
      const promises = notifications.map(notif => 
        fetch('/api/notifications/mark-read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chatId: notif.chatId })
        })
      )
      
      await Promise.all(promises)
      
      // Clear all notifications from the list
      setNotifications([])
      setTotalUnread(0)
      
      // Show success feedback
      console.log('All notifications marked as read')
    } catch (error) {
      console.error('Error marking all as read:', error)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60)
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${Math.floor(diffInMinutes)}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return date.toLocaleDateString()
  }

  const truncateMessage = (content: string, maxLength: number = 50) => {
    return content.length > maxLength ? content.substring(0, maxLength) + '...' : content
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <IoNotifications className="h-5 w-5" />
          {totalUnread > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs font-bold animate-pulse bg-green-500 text-white"
            >
              {totalUnread > 99 ? '99+' : totalUnread}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
        <div className="p-3 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IoNotifications className="h-4 w-4" />
              <span className="font-semibold">Notifications</span>
              {totalUnread > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {totalUnread} unread
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchNotifications}
                disabled={loading}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                {loading ? (
                  <div className="w-3 h-3 animate-spin rounded-full border border-gray-400 border-t-transparent"></div>
                ) : (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                )}
              </Button>
              {notifications.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Mark all read
                </Button>
              )}
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className="p-4 text-center text-muted-foreground">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
            Loading notifications...
          </div>
        ) : error ? (
          <div className="p-4 text-center">
            <div className="text-red-500 mb-2">⚠️</div>
            <p className="text-sm text-muted-foreground mb-3">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setError(null)
                fetchNotifications()
              }}
              className="text-xs"
            >
              Try Again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground">
            <IoChatbubbles className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>No new notifications</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <DropdownMenuItem
              key={notification.chatId}
              onClick={() => handleNotificationClick(notification.chatId)}
              className="p-3 cursor-pointer hover:bg-accent/50 transition-all duration-200"
            >
              <div className="flex items-start gap-3 w-full">
                {/* Profile Picture */}
                <div className="flex-shrink-0">
                  {notification.lastMessage.sender.image ? (
                    <img 
                      src={notification.lastMessage.sender.image} 
                      alt={notification.lastMessage.sender.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-medium">
                        {notification.lastMessage.sender.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Message Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm truncate">{notification.chatName}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <IoTime className="h-3 w-3" />
                      {formatTime(notification.lastMessage.created_at)}
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-1">
                    {notification.lastMessage.sender.id === session?.user?.id ? 'You: ' : ''}
                    {truncateMessage(notification.lastMessage.content)}
                  </p>
                  
                  {notification.unreadCount > 1 && (
                    <Badge variant="secondary" className="text-xs">
                      +{notification.unreadCount - 1} more
                    </Badge>
                  )}
                </div>
              </div>
            </DropdownMenuItem>
          ))
        )}
        
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="p-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full justify-center"
                onClick={() => {
                  router.push('/chat')
                  setOpen(false)
                }}
              >
                View All Chats
              </Button>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

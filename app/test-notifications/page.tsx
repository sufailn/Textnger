"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"

export default function TestNotificationsPage() {
  const { data: session } = useSession()
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [loading, setLoading] = useState(false)

  const checkUnreadCount = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/notifications/unread')
      if (response.ok) {
        const data = await response.json()
        setUnreadCount(typeof data === 'number' ? data : (data.count || 0))
      }
    } catch (error) {
      console.error('Error checking unread count:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (chatId: string) => {
    try {
      setLoading(true)
      const response = await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId })
      })
      
      if (response.ok) {
        console.log('Marked as read successfully')
        await checkUnreadCount() // Refresh count
      } else {
        console.error('Failed to mark as read')
      }
    } catch (error) {
      console.error('Error marking as read:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      checkUnreadCount()
    }
  }, [session?.user?.id])

  if (!session) {
    return <div className="p-8">Please sign in to test notifications</div>
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Notification Test Page</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Current Unread Count:</h2>
          <p className="text-2xl font-bold text-blue-600">{unreadCount}</p>
        </div>

        <div className="flex gap-4">
          <Button onClick={checkUnreadCount} disabled={loading}>
            {loading ? "Checking..." : "Refresh Count"}
          </Button>
          
          <Button 
            onClick={() => markAsRead("d7d27518-d730-4b17-b595-b8dd5ec928e0")} 
            disabled={loading}
            variant="outline"
          >
            Mark Chat 1 as Read
          </Button>
          
          <Button 
            onClick={() => markAsRead("ec58015e-e150-4a5b-895c-d2ebc60013e0")} 
            disabled={loading}
            variant="outline"
          >
            Mark Chat 2 as Read
          </Button>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Click "Refresh Count" to check current unread messages</li>
            <li>Click "Mark Chat X as Read" to mark specific chats as read</li>
            <li>Go to the chat page and see if notifications clear</li>
            <li>Send a message in another chat to see if count increases</li>
          </ol>
        </div>

        <div className="p-4 bg-yellow-50 rounded-lg">
          <h3 className="font-semibold mb-2">Debug Info:</h3>
          <p className="text-sm">User ID: {session.user.id}</p>
          <p className="text-sm">Username: {session.user.username}</p>
          <p className="text-sm">Last checked: {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  )
}

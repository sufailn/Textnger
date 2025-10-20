"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { NotificationDropdown } from "@/components/notification-dropdown"

export default function TestNotificationRemovalPage() {
  const { data: session } = useSession()
  const [testMessages, setTestMessages] = useState<string[]>([])

  const addTestMessage = (message: string) => {
    setTestMessages(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  if (!session) {
    return <div className="p-8">Please sign in to test notification removal</div>
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Test Notification Removal</h1>
      
      <div className="space-y-6">
        {/* Notification Bell Test */}
        <div className="p-4 bg-blue-50 rounded-lg">
          <h2 className="font-semibold mb-4">Notification Bell Test</h2>
          <div className="flex items-center gap-4">
            <NotificationDropdown />
            <div className="text-sm text-gray-600">
              Click the bell to see notifications, then click on any notification to see it disappear
            </div>
          </div>
        </div>

        {/* Test Instructions */}
        <div className="p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold mb-2">Test Steps:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Send messages in different chats to create notifications</li>
            <li>Click the notification bell above</li>
            <li>Click on any notification - it should disappear immediately</li>
            <li>Click "Mark all read" to clear all notifications at once</li>
            <li>Use the refresh button to manually update notifications</li>
          </ol>
        </div>

        {/* Test Messages Log */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Test Messages:</h3>
          <div className="space-y-2">
            <Button 
              onClick={() => addTestMessage("Notification removal test started")}
              variant="outline"
              size="sm"
            >
              Add Test Message
            </Button>
            {testMessages.length > 0 && (
              <div className="max-h-32 overflow-y-auto">
                {testMessages.map((msg, index) => (
                  <div key={index} className="text-xs text-gray-600 py-1">
                    {msg}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Expected Behavior */}
        <div className="p-4 bg-yellow-50 rounded-lg">
          <h3 className="font-semibold mb-2">Expected Behavior:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>✅ Notifications appear in the dropdown</li>
            <li>✅ Clicking a notification removes it immediately</li>
            <li>✅ Total unread count decreases when notifications are removed</li>
            <li>✅ "Mark all read" clears all notifications at once</li>
            <li>✅ Refresh button updates the notification list</li>
            <li>✅ Navigation to chat works when clicking notifications</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

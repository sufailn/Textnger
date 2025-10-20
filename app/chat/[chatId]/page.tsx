"use client"

import { use, useEffect, useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { IoTrash, IoEllipsisVertical } from "react-icons/io5"
import { MessageStatusTicks } from "@/components/message-status-ticks"
import type { MessageStatus } from "@/components/message-status-ticks"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function ChatPage({ params }: { params: Promise<{ chatId: string }> }) {
  const { chatId } = use(params)
  const router = useRouter()
  const { data: session, status } = useSession()
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [otherUser, setOtherUser] = useState<any>(null)
  const [isSending, setIsSending] = useState(false)
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const [isOnline, setIsOnline] = useState(false)
  const [lastSeen, setLastSeen] = useState<string | null>(null)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false) // Start with false to prevent auto-scroll on load
  const [hasInitiallyScrolled, setHasInitiallyScrolled] = useState(false)

  useEffect(() => {
    if (status === "loading") return
    if (!session) {
      router.push("/auth/signin")
      return
    }

    const fetchChatData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch chat details and messages in parallel
        const [chatResponse, messagesResponse] = await Promise.all([
          fetch(`/api/chats/${chatId}`),
          fetch(`/api/chats/${chatId}/messages`)
        ])
        
        if (!chatResponse.ok || !messagesResponse.ok) {
          throw new Error(`HTTP Error: ${chatResponse.status} / ${messagesResponse.status}`)
        }
        
        const [chatData, messagesData] = await Promise.all([
          chatResponse.json(),
          messagesResponse.json()
        ])
        
        // Find the other user (not the current user)
        const otherUser = chatData?.participants?.find((p: any) => p.user.id !== session?.user?.id)?.user
        setOtherUser(otherUser)
        setMessages(messagesData || [])
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message)
        } else {
          setError("Unknown error occurred")
        }
        console.error('Error fetching chat data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchChatData()
  }, [session, status, chatId, router])

  // Auto-refresh messages every 0.2 seconds
  useEffect(() => {
    if (!session || loading) return

    const refreshMessages = async () => {
      try {
        const response = await fetch(`/api/chats/${chatId}/messages`)
        if (response.ok) {
          const data = await response.json()
          const previousMessageCount = messages.length
          setMessages(data || [])
          
          // If new messages arrived while viewing chat, mark them as read
          if (data && data.length > previousMessageCount) {
            // Mark messages as read (update last_seen_at)
            fetch('/api/notifications/mark-read', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ chatId })
            }).catch(err => console.error('Failed to mark new messages as read:', err))
          }
        }
      } catch (err) {
        // Silently fail to avoid disrupting user experience
        console.error('Failed to refresh messages:', err)
      }
    }

    // Refresh every 200ms (0.2 seconds)
    const interval = setInterval(refreshMessages, 200)

    return () => clearInterval(interval)
  }, [session, chatId, loading, messages.length])

  // Check if user is near bottom of chat
  const isNearBottom = useCallback(() => {
    const container = messagesContainerRef.current
    if (!container) return true
    
    const threshold = 150 // pixels from bottom
    const position = container.scrollHeight - container.scrollTop - container.clientHeight
    return position < threshold
  }, [])

  // Handle scroll to detect if user is reading older messages
  const handleScroll = useCallback(() => {
    setShouldAutoScroll(isNearBottom())
  }, [isNearBottom])

  // Restore scroll position on initial load
  useEffect(() => {
    if (!hasInitiallyScrolled && messages.length > 0 && messagesContainerRef.current) {
      const savedScrollPosition = sessionStorage.getItem(`chat-scroll-${chatId}`)
      
      if (savedScrollPosition) {
        // Restore saved scroll position
        const position = parseInt(savedScrollPosition, 10)
        messagesContainerRef.current.scrollTop = position
        
        // Check if we're near bottom after restoring position
        setTimeout(() => {
          setShouldAutoScroll(isNearBottom())
        }, 100)
      } else {
        // No saved position, scroll to bottom for new chat
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
        setShouldAutoScroll(true)
      }
      
      setHasInitiallyScrolled(true)
    }
  }, [messages.length, hasInitiallyScrolled, chatId, isNearBottom])

  // Save scroll position when scrolling
  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container) return

    const saveScrollPosition = () => {
      sessionStorage.setItem(`chat-scroll-${chatId}`, container.scrollTop.toString())
    }

    container.addEventListener('scroll', saveScrollPosition)
    return () => container.removeEventListener('scroll', saveScrollPosition)
  }, [chatId])

  // Auto-scroll to bottom only when appropriate
  useEffect(() => {
    // Only auto-scroll if user is near bottom or it's a new message
    // Skip this on initial load (handled by restore scroll position effect)
    if (shouldAutoScroll && hasInitiallyScrolled) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, shouldAutoScroll, hasInitiallyScrolled])

  // Check online status and last seen
  useEffect(() => {
    if (!otherUser?.id) return

    const checkPresence = async () => {
      try {
        const response = await fetch(`/api/users/${otherUser.id}/presence`)
        if (response.ok) {
          const data = await response.json()
          const lastActiveAt = data.last_active_at ? new Date(data.last_active_at) : null
          const now = new Date()
          
          if (lastActiveAt) {
            const diffInSeconds = (now.getTime() - lastActiveAt.getTime()) / 1000
            // Consider online if active within last 60 seconds
            setIsOnline(diffInSeconds < 60)
            setLastSeen(data.last_active_at)
          } else {
            setIsOnline(false)
            setLastSeen(null)
          }
        }
      } catch (err) {
        console.error('Failed to check presence:', err)
      }
    }

    // Check presence immediately
    checkPresence()

    // Check presence every 5 seconds
    const interval = setInterval(checkPresence, 5000)

    return () => clearInterval(interval)
  }, [otherUser?.id])

  // Mark messages as delivered when user comes online
  useEffect(() => {
    if (session?.user?.id && chatId && !loading) {
      const markAsDelivered = async () => {
        try {
          await fetch(`/api/chats/${chatId}/messages/mark-delivered`, {
            method: 'POST'
          })
        } catch (error) {
          console.error('Failed to mark messages as delivered:', error)
        }
      }
      
      markAsDelivered()
    }
  }, [session?.user?.id, chatId, loading])

  // Mark messages as read when chat is viewed
  useEffect(() => {
    if (session?.user?.id && chatId && !loading) {
      const markAsRead = async () => {
        try {
          // Mark as read for message status ticks
          await fetch(`/api/chats/${chatId}/messages/mark-read`, {
            method: 'POST'
          })
          
          // Also update notification read status
          await fetch('/api/notifications/mark-read', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chatId })
          })
        } catch (error) {
          console.error('Failed to mark messages as read:', error)
        }
      }
      
      markAsRead()
      
      // Mark as read every 5 seconds while viewing chat
      const interval = setInterval(markAsRead, 5000)
      return () => clearInterval(interval)
    }
  }, [session?.user?.id, chatId, loading])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending) return

    const messageContent = newMessage.trim()
    setNewMessage("") // Clear input immediately for better UX
    setIsSending(true)
    setShouldAutoScroll(true) // Always scroll to bottom when sending a message
    
    // Clear saved scroll position when sending (user wants to see their message)
    sessionStorage.removeItem(`chat-scroll-${chatId}`)

    try {
      console.log('Sending message:', { chatId, content: messageContent })

      const response = await fetch(`/api/chats/${chatId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageContent, messageType: 'text' })
      })

      const responseData = await response.json()
      console.log('Send message response:', { status: response.status, data: responseData })

      if (response.ok) {
        // Message will appear automatically via auto-refresh (every 0.2s)
        // No need to manually refresh anymore
      } else {
        // Restore message on error
        setNewMessage(messageContent)
        setError(`Failed to send message: ${responseData.error || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Failed to send message:', err)
      setNewMessage(messageContent) // Restore message on error
      setError(`Network error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsSending(false)
    }
  }

  const handleClearChat = async () => {
    try {
      const response = await fetch(`/api/chats/${chatId}/clear`, {
        method: 'POST',
      })

      if (response.ok) {
        setMessages([])
        setShowClearDialog(false)
      } else {
        const data = await response.json()
        setError(`Failed to clear chat: ${data.error || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Failed to clear chat:', err)
      setError(`Network error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const response = await fetch(`/api/chats/${chatId}/messages/${messageId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Remove message from UI
        setMessages(prev => prev.filter(m => m.id !== messageId))
        setMessageToDelete(null)
      } else {
        const data = await response.json()
        setError(`Failed to delete message: ${data.error || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Failed to delete message:', err)
      setError(`Network error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const formatLastSeen = (lastSeenDate: string | null) => {
    if (!lastSeenDate) return "Offline"
    
    const now = new Date()
    const lastSeen = new Date(lastSeenDate)
    const diffInSeconds = (now.getTime() - lastSeen.getTime()) / 1000
    
    if (diffInSeconds < 60) return "Just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
    
    return lastSeen.toLocaleDateString()
  }

  if (status === "loading" || loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2 text-red-600">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 p-2 sm:p-4 shadow-sm sticky top-0 z-10 flex-shrink-0">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
            <button 
              onClick={() => router.push("/chat")}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <div className="relative flex-shrink-0">
                {otherUser?.image ? (
                  <img 
                    src={otherUser.image} 
                    alt={otherUser.name || otherUser.username}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover ring-2 ring-blue-100"
                  />
                ) : (
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-xs sm:text-sm">
                      {(otherUser?.name || otherUser?.username || "U").charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className={`absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 ${isOnline ? 'bg-green-400' : 'bg-gray-400'} rounded-full border-2 border-white`}></div>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-lg font-semibold text-gray-900 truncate">
                  {otherUser?.name || otherUser?.username || "User"}
                </h1>
                {otherUser?.username && otherUser?.name && (
                  <p className="text-xs sm:text-sm text-gray-500 truncate hidden sm:block">@{otherUser.username}</p>
                )}
                <p className={`text-xs font-medium ${isOnline ? 'text-green-500' : 'text-gray-500'} truncate`}>
                  {isOnline ? 'Online' : `Last seen ${formatLastSeen(lastSeen)}`}
                </p>
              </div>
            </div>
          </div>
          
          {/* Chat Options Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <IoEllipsisVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => setShowClearDialog(true)}
                className="text-red-600 focus:text-red-600 cursor-pointer"
              >
                <IoTrash className="h-4 w-4 mr-2" />
                Clear Chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Messages */}
      <div 
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-2 sm:p-4 space-y-2"
      >
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-12">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Start the conversation!</h3>
            <p className="text-gray-500">Send your first message to begin chatting</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isOwnMessage = message.sender?.id === session?.user?.id
            const senderName = message.sender?.name || message.sender?.username || 'User'
            const senderImage = message.sender?.image
            
            return (
              <div key={index} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-2 sm:mb-3 group`}>
                <div className={`flex items-end gap-1.5 sm:gap-2 max-w-[75%] sm:max-w-xs lg:max-w-md ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Profile Picture */}
                  {!isOwnMessage && (
                    <div className="flex-shrink-0 mb-1 hidden sm:block">
                      {senderImage ? (
                        <img 
                          src={senderImage} 
                          alt={senderName}
                          className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-white shadow-sm"
                        />
                      ) : (
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-white text-xs sm:text-sm font-medium">
                            {senderName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Message Content */}
                  <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                    {/* Sender Name (only for other user's messages) */}
                    {!isOwnMessage && (
                      <p className="text-xs text-gray-500 mb-1 px-2 font-medium hidden sm:block">{senderName}</p>
                    )}
                    
                    {/* Message Bubble */}
                    <div className="relative">
                      <div className={`px-3 py-2 sm:px-4 sm:py-3 rounded-2xl shadow-sm max-w-full ${
                        isOwnMessage 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-md' 
                          : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
                      }`}>
                        <p className="text-xs sm:text-sm leading-relaxed break-words">{message.content}</p>
                        <div className={`flex items-center justify-end gap-1 text-xs mt-1 sm:mt-2 ${
                          isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          <span>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {isOwnMessage && (
                            <MessageStatusTicks 
                              status={(message.status || (isOnline ? 'delivered' : 'sent')) as MessageStatus}
                              className="ml-1"
                              size="sm"
                            />
                          )}
                        </div>
                      </div>
                      
                      {/* Delete Button (shown on hover) */}
                      <button
                        onClick={() => setMessageToDelete(message.id)}
                        className={`absolute ${isOwnMessage ? '-left-6 sm:-left-8' : '-right-6 sm:-right-8'} top-1/2 -translate-y-1/2 p-1 sm:p-1.5 rounded-full bg-red-100 hover:bg-red-200 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block`}
                        title="Delete message"
                      >
                        <IoTrash className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-600" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Own Profile Picture */}
                  {isOwnMessage && (
                    <div className="flex-shrink-0 mb-1 hidden sm:block">
                      {session?.user?.image ? (
                        <img 
                          src={session.user.image} 
                          alt={session.user.name || 'You'}
                          className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-white shadow-sm"
                        />
                      ) : (
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-white text-xs sm:text-sm font-medium">
                            {(session?.user?.name || 'You').charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to Bottom Button */}
      {!shouldAutoScroll && (
        <button
          onClick={() => {
            setShouldAutoScroll(true)
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
          }}
          className="fixed bottom-20 sm:bottom-24 right-4 sm:right-8 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2.5 sm:p-3 shadow-lg transition-all duration-200 hover:scale-110 z-20"
          title="Scroll to bottom"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      )}
      
      {/* Message Input */}
      <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200/50 p-2 sm:p-4 sticky bottom-0 flex-shrink-0">
        <form onSubmit={sendMessage} className="flex gap-2 sm:gap-3 items-end">
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="w-full border border-gray-300 rounded-2xl py-2 px-3 pr-10 sm:py-3 sm:px-4 sm:pr-12 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition-all duration-200"
              required
            />
            <button
              type="button"
              className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors hidden sm:block"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
          </div>
          <button
            type="submit"
            disabled={!newMessage.trim() || isSending}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl p-2.5 sm:p-3 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 shadow-lg flex-shrink-0"
          >
            {isSending ? (
              <svg className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            ) : (
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </form>
      </div>

      {/* Clear Chat Confirmation Dialog */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear Chat?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all messages in this chat from the database. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearChat} className="bg-red-600 hover:bg-red-700">
              Clear Chat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Message Confirmation Dialog */}
      <AlertDialog open={!!messageToDelete} onOpenChange={() => setMessageToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this message from the database. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => messageToDelete && handleDeleteMessage(messageToDelete)} 
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Message
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
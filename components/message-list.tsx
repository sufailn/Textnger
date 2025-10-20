"use client"

import { useEffect, useRef, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { IoRefresh, IoTrash } from "react-icons/io5"
import { useSession } from "next-auth/react"
import { subscribeToMessages, unsubscribeFromMessages } from "@/lib/supabase/realtime"
import useSWR from "swr"
import Image from "next/image"
import { playMessageNotificationSound } from "@/lib/notification-sound"
import { MessageStatusTicks } from "@/components/message-status-ticks"
import type { MessageStatus } from "@/components/message-status-ticks"

interface User {
  id: string
  name: string
  username: string
  image: string | null
}

interface Message {
  id: string
  chat_id: string
  sender_id: string
  content: string
  message_type: "text" | "image" | "link"
  created_at: string
  sender: User
}

interface MessageListProps {
  chatId: string
  onMessageDeleted?: () => void
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function MessageList({ chatId, onMessageDeleted }: MessageListProps) {
  const { data: session } = useSession()
  const isProd = process.env.NODE_ENV === "production"
  const { data: initialMessages, mutate, isLoading } = useSWR<Message[]>(`/api/chats/${chatId}/messages`, fetcher, {
    // Keep dev very snappy, ease off in production to avoid serverless cold starts
    refreshInterval: isProd ? 1200 : 200,
    revalidateOnFocus: isProd ? true : false,
    revalidateOnReconnect: true,
    dedupingInterval: isProd ? 600 : 100,
    // Add error retry
    errorRetryCount: 3,
    errorRetryInterval: 1000,
  })
  const [messages, setMessages] = useState<Message[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)

  // Update messages when initial data loads with smooth transition
  useEffect(() => {
    if (initialMessages) {
      setMessages(prev => {
        // Only update if there are actual changes to avoid unnecessary re-renders
        if (JSON.stringify(prev) !== JSON.stringify(initialMessages)) {
          return initialMessages
        }
        return prev
      })
    }
  }, [initialMessages])

  // Subscribe to real-time updates
  useEffect(() => {
    const channel = subscribeToMessages(chatId, (newMessage) => {
      // Play notification sound for new messages from other users
      if (newMessage.sender_id !== session?.user?.id) {
        playMessageNotificationSound()
      }
      
      // Optimistically add the new message
      setMessages(prev => [...prev, newMessage])
      // Update SWR cache without refetching
      mutate(prev => prev ? [...prev, newMessage] : [newMessage], false)
    })

    return () => {
      unsubscribeFromMessages(channel)
    }
  }, [chatId, mutate, session?.user?.id])

  // Check if user is near bottom of chat
  const isNearBottom = () => {
    const container = containerRef.current
    if (!container) return true
    
    const threshold = 150 // pixels from bottom
    const position = container.scrollHeight - container.scrollTop - container.clientHeight
    return position < threshold
  }

  // Handle scroll to detect if user is reading older messages
  const handleScroll = () => {
    setShouldAutoScroll(isNearBottom())
  }

  // Auto-scroll to bottom only when appropriate
  useEffect(() => {
    // Only auto-scroll if user is near bottom
    if (shouldAutoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, shouldAutoScroll])

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })
  }

  const handleDeleteMessage = async (messageId: string) => {
    if (!confirm("Are you sure you want to delete this message?")) return

    try {
      const response = await fetch(`/api/chats/${chatId}/messages/${messageId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete message")

      // Update local state
      setMessages(prev => prev.filter(msg => msg.id !== messageId))
      mutate(prev => prev?.filter(msg => msg.id !== messageId) || [], false)
      onMessageDeleted?.()
    } catch (error) {
      console.error("Error deleting message:", error)
    }
  }

  const renderMessageContent = (message: Message) => {
    if (message.message_type === "image") {
      return (
        <div className="relative w-64 h-64 rounded-lg overflow-hidden">
          <Image src={message.content || "/placeholder.svg"} alt="Shared image" fill className="object-cover" />
        </div>
      )
    }

    if (message.message_type === "link") {
      const urlRegex = /(https?:\/\/[^\s]+)/g
      const parts = message.content.split(urlRegex)

      return (
        <div className="space-y-1">
          {parts.map((part, index) => {
            if (part.match(urlRegex)) {
              return (
                <a
                  key={index}
                  href={part}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline break-all block"
                >
                  {part}
                </a>
              )
            }
            return part ? <span key={index}>{part}</span> : null
          })}
        </div>
      )
    }

    return <p className="whitespace-pre-wrap break-words">{message.content}</p>
  }

  if (isLoading || !initialMessages) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <IoRefresh className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div 
      ref={containerRef} 
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {/* Subtle loading indicator */}
      <div className="flex justify-center">
        <div className="w-1 h-1 bg-muted-foreground/30 rounded-full animate-pulse"></div>
      </div>
      
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p>No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((message) => {
          const isOwnMessage = message.sender_id === session?.user?.id

          return (
            <div key={message.id} className={`flex gap-3 group ${isOwnMessage ? "flex-row-reverse" : ""}`}>
              <Avatar className="h-8 w-8 flex-shrink-0">
                <AvatarImage src={message.sender.image || undefined} alt={message.sender.name} />
                <AvatarFallback>{message.sender.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className={`flex flex-col gap-1 max-w-[70%] ${isOwnMessage ? "items-end" : ""}`}>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium">{isOwnMessage ? "You" : message.sender.name}</span>
                  <span className="text-xs text-muted-foreground">{formatTime(message.created_at)}</span>
                </div>
                <div className="flex items-end gap-2">
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isOwnMessage ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      {renderMessageContent(message)}
                      {isOwnMessage && (
                        <div className="flex items-center justify-end gap-1 mt-1">
                          <MessageStatusTicks 
                            status={(message.status || 'sent') as MessageStatus}
                            size="sm"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  {isOwnMessage && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteMessage(message.id)}
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <IoTrash className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )
        })
      )}
      <div ref={messagesEndRef} />
      
      {/* Scroll to Bottom Button */}
      {!shouldAutoScroll && (
        <button
          onClick={() => {
            setShouldAutoScroll(true)
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
          }}
          className="fixed bottom-24 right-8 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full p-3 shadow-lg transition-all duration-200 hover:scale-110 z-20"
          title="Scroll to bottom"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      )}
    </div>
  )
}

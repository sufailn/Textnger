"use client"

import type React from "react"
import { useEffect, useState } from "react"

import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { IoRefresh, IoEye } from "react-icons/io5"
import useSWR from "swr"
import { useSession } from "next-auth/react"
import { Badge } from "@/components/ui/badge"

interface User {
  id: string
  name: string
  username: string
  image: string | null
}

interface ChatParticipant {
  id: string
  chat_id: string
  user_id: string
  is_hidden: boolean
  user: User
}

interface Message {
  id: string
  content: string
  message_type: string
  created_at: string
  sender: {
    name: string
    username: string
  }
}

interface Chat {
  id: string
  created_at: string
  updated_at: string
  participants: ChatParticipant[]
  last_message?: Message
  unread_count?: number
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface ChatListProps {
  showHidden?: boolean
}

export function ChatList({ showHidden = false }: ChatListProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const isProd = process.env.NODE_ENV === "production"
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
  const {
    data: allChats,
    isLoading,
    mutate,
  } = useSWR<Chat[]>("/api/chats", fetcher, {
    refreshInterval: isProd ? 1500 : 500,
    revalidateOnFocus: isProd ? true : false,
    revalidateOnReconnect: true,
    dedupingInterval: isProd ? 700 : 200,
  })

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      mutate()
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(interval)
  }, [mutate])

  // Fetch unread counts for all chats
  useEffect(() => {
    if (!session?.user?.id || !allChats) return

    const fetchUnreadCounts = async () => {
      try {
        const response = await fetch('/api/notifications/unread')
        if (response.ok) {
          const data = await response.json()
          // data has structure: { count: total, chatCounts: { chatId: count } }
          if (data.chatCounts) {
            setUnreadCounts(data.chatCounts)
          }
        }
      } catch (error) {
        console.error('Error fetching unread counts:', error)
      }
    }

    fetchUnreadCounts()

    // Refresh every 2 seconds
    const interval = setInterval(fetchUnreadCounts, 2000)

    return () => clearInterval(interval)
  }, [session?.user?.id, allChats])

  const chats = (allChats || []).filter((chat) => {
    const userParticipant = chat.participants.find((p) => p.user_id === session?.user?.id)
    const isHidden = userParticipant?.is_hidden || false
    const shouldShow = showHidden ? isHidden : !isHidden
    
    // Debug logging
    if (process.env.NODE_ENV === 'development') {
      console.log('Chat:', chat.id, 'isHidden:', isHidden, 'showHidden:', showHidden, 'shouldShow:', shouldShow)
    }
    
    return shouldShow
  })

  const getOtherUser = (chat: Chat) => {
    return chat.participants.find((p) => p.user_id !== session?.user?.id)?.user
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    } else if (diffInHours < 48) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    }
  }

  const handleUnhide = async (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation()
    try {
      const response = await fetch(`/api/chats/${chatId}/hide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: false }),
      })
      
      if (response.ok) {
        // Force refresh the data
        await mutate()
        console.log('Chat unhidden successfully:', chatId)
      } else {
        console.error('Failed to unhide chat:', await response.text())
      }
    } catch (error) {
      console.error("[v0] Error unhiding chat:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <IoRefresh className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!chats || chats.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          {showHidden ? (
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
              />
            </svg>
          ) : (
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          )}
        </div>
        <h3 className="font-semibold text-lg mb-2">{showHidden ? "No hidden chats" : "No chats yet"}</h3>
        <p className="text-muted-foreground">
          {showHidden ? "You haven't hidden any conversations" : "Start a conversation by discovering users"}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {chats.map((chat) => {
        const otherUser = getOtherUser(chat)
        if (!otherUser) return null

        return (
          <Card
            key={chat.id}
            className={`p-3 sm:p-4 hover:bg-accent/50 transition-colors cursor-pointer ${
              showHidden ? 'border-orange-200 bg-orange-50/50' : ''
            }`}
            onClick={() => router.push(`/chat/${chat.id}`)}
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <Avatar className="h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0">
                <AvatarImage src={otherUser.image || undefined} alt={otherUser.name} />
                <AvatarFallback>{otherUser.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                    <p className="font-semibold truncate text-sm sm:text-base">{otherUser.name}</p>
                    {showHidden && (
                      <Badge variant="secondary" className="text-xs hidden sm:inline-flex">
                        Hidden
                      </Badge>
                    )}
                    {unreadCounts[chat.id] > 0 && (
                      <Badge 
                        className="h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center p-0 text-xs font-bold rounded-full bg-green-500 text-white hover:bg-green-600 flex-shrink-0"
                      >
                        {unreadCounts[chat.id] > 99 ? '99+' : unreadCounts[chat.id]}
                      </Badge>
                    )}
                  </div>
                  {chat.last_message && (
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {formatTime(chat.last_message.created_at)}
                    </span>
                  )}
                </div>
                {chat.last_message ? (
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">
                    {chat.last_message.sender.username === session?.user?.username ? "You: " : ""}
                    {chat.last_message.message_type === "image"
                      ? "📷 Image"
                      : chat.last_message.message_type === "link"
                        ? "🔗 Link"
                        : chat.last_message.content}
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm text-muted-foreground">No messages yet</p>
                )}
              </div>
              {showHidden && (
                <Button variant="outline" size="sm" onClick={(e) => handleUnhide(e, chat.id)} className="flex-shrink-0">
                  <IoEye className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Unhide</span>
                </Button>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}

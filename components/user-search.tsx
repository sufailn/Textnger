"use client"

import { useState, useEffect } from "react"
import { IoSearch, IoRefresh } from "react-icons/io5"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import useSWR from "swr"

interface User {
  id: string
  name: string
  username: string
  email: string
  image: string | null
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [startingChatId, setStartingChatId] = useState<string | null>(null)
  const router = useRouter()
  const isProd = process.env.NODE_ENV === "production"

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const { data: users, isLoading } = useSWR<User[]>(
    debouncedQuery ? `/api/users/search?q=${encodeURIComponent(debouncedQuery)}` : "/api/users/search",
    fetcher,
    {
      refreshInterval: isProd ? 2000 : 1000,
      revalidateOnFocus: isProd ? true : false,
      dedupingInterval: isProd ? 800 : 500,
    }
  )

  const handleStartChat = async (userId: string) => {
    try {
      setStartingChatId(userId)
      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: userId }),
      })

      const data = await response.json()
      if (!response.ok || !data?.chatId) {
        throw new Error(data?.error || "Failed to create chat")
      }
      router.push(`/chat/${data.chatId}`)
    } catch (error) {
      console.error("[v0] Error starting chat:", error)
    } finally {
      setStartingChatId(null)
    }
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="relative">
        <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 text-sm sm:text-base"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <IoRefresh className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : users && users.length > 0 ? (
        <div className="space-y-2">
          {users.map((user) => (
            <Card key={user.id} className="p-3 sm:p-4 hover:bg-accent/50 transition-colors">
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <Avatar className="h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate text-sm sm:text-base">{user.name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">@{user.username}</p>
                  </div>
                </div>
                <Button onClick={() => handleStartChat(user.id)} size="sm" className="flex-shrink-0 text-xs sm:text-sm" disabled={startingChatId === user.id}>
                  {startingChatId === user.id ? "Starting..." : "Chat"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          {searchQuery ? "No users found" : "Search for users to start chatting"}
        </div>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { UserSearch } from "@/components/user-search"
import { ChatList } from "@/components/chat-list"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { IoAddCircle, IoLogOut, IoEyeOff, IoPhonePortrait, IoPhonePortraitOutline } from "react-icons/io5"
import { signOut } from "next-auth/react"
import { NotificationDropdown } from "@/components/notification-dropdown"
import { SmartInstallButton } from "@/components/smart-install-button"

export default function ChatPage() {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState("chats")
  const [showHidden, setShowHidden] = useState(false)

  if (!session?.user) {
    return null
  }

  return (
    <div className="flex flex-col bg-background h-screen">
      {/* Header */}
      <header className="border-b bg-card flex-shrink-0">
        <div className="container max-w-4xl mx-auto px-2 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center animate-pulse flex-shrink-0">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-bold truncate">Textenger</h1>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">@{session.user.username}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <NotificationDropdown />
              <SmartInstallButton />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.reload()}
                className="text-muted-foreground hover:text-foreground hidden sm:flex"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </Button>
              <Avatar className="h-7 w-7 sm:h-9 sm:w-9 hidden sm:flex">
                <AvatarImage src={session.user.image || undefined} alt={session.user.name} />
                <AvatarFallback>{session.user.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="icon" onClick={() => signOut({ callbackUrl: "/auth/signin" })} className="h-8 w-8 sm:h-10 sm:w-10">
                <IoLogOut className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <div className="container max-w-4xl mx-auto px-2 sm:px-4 py-3 sm:py-6 h-full">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-2 mb-3 sm:mb-6">
              <TabsTrigger value="chats" className="text-sm sm:text-base">
                <span className="hidden sm:inline">My Chats</span>
                <span className="sm:hidden">Chats</span>
              </TabsTrigger>
              <TabsTrigger value="discover" className="text-sm sm:text-base">
                <IoAddCircle className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Discover</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chats" className="flex-1 overflow-auto mt-0 space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="text-base sm:text-lg font-semibold">
                  {showHidden ? "Hidden Chats" : "Active Chats"}
                  {showHidden && (
                    <span className="ml-2 text-xs sm:text-sm text-muted-foreground hidden md:inline">
                      (Click "Unhide" to restore)
                    </span>
                  )}
                </h2>
                <Button variant="outline" size="sm" onClick={() => setShowHidden(!showHidden)} className="w-full sm:w-auto">
                  <IoEyeOff className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">{showHidden ? "Show Active Chats" : "Show Hidden Chats"}</span>
                  <span className="sm:hidden">{showHidden ? "Active" : "Hidden"}</span>
                </Button>
              </div>
              <ChatList showHidden={showHidden} />
            </TabsContent>

            <TabsContent value="discover" className="flex-1 overflow-auto mt-0">
              <UserSearch />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

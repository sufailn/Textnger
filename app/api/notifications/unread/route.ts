import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const chatId = searchParams.get('chatId')
    const admin = getSupabaseAdminClient()

    let query = admin
      .from("messages")
      .select("id, chat_id, created_at")
      .order("created_at", { ascending: false })

    // If specific chat, only count messages from that chat
    if (chatId) {
      query = query.eq("chat_id", chatId)
    }

    // Get all messages
    const { data: messages, error: messagesError } = await query
    if (messagesError) throw messagesError

    if (!messages || messages.length === 0) {
      return NextResponse.json({ count: 0 })
    }

    // Get user's last seen timestamps for each chat
    const { data: participants, error: participantsError } = await admin
      .from("chat_participants")
      .select("chat_id, last_seen_at, last_cleared_at")
      .eq("user_id", session.user.id)

    if (participantsError) throw participantsError

    // Create a map of chat_id to last seen timestamp
    const lastSeenMap = new Map<string, string>()
    participants?.forEach(participant => {
      const lastSeen = participant.last_seen_at || participant.last_cleared_at
      if (lastSeen) {
        lastSeenMap.set(participant.chat_id, lastSeen)
      }
    })

    // Count unread messages
    let unreadCount = 0
    const chatUnreadCounts = new Map<string, number>()

    messages.forEach(message => {
      const lastSeen = lastSeenMap.get(message.chat_id)
      if (!lastSeen || new Date(message.created_at) > new Date(lastSeen)) {
        unreadCount++
        chatUnreadCounts.set(message.chat_id, (chatUnreadCounts.get(message.chat_id) || 0) + 1)
      }
    })

    return NextResponse.json({ 
      count: unreadCount,
      chatCounts: Object.fromEntries(chatUnreadCounts)
    })
  } catch (error) {
    console.error("[v0] Error fetching unread count:", error)
    return NextResponse.json({ error: "Failed to fetch unread count" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const admin = getSupabaseAdminClient()

    // Get all chats for the user
    const { data: chats, error: chatsError } = await admin
      .from("chat_participants")
      .select(`
        chat_id,
        chat:chats(id, created_at, updated_at)
      `)
      .eq("user_id", session.user.id)
      .eq("is_hidden", false)

    if (chatsError) throw chatsError

    const notifications = []

    for (const chatParticipant of chats || []) {
      const chatId = chatParticipant.chat_id
      
      // Get unread count for this chat
      const { data: participant } = await admin
        .from("chat_participants")
        .select("last_cleared_at")
        .eq("chat_id", chatId)
        .eq("user_id", session.user.id)
        .single()

      const lastClearedAt = participant?.last_cleared_at || null

      // Get unread messages
      let query = admin
        .from("messages")
        .select(`
          id,
          content,
          created_at,
          sender_id,
          sender:users!messages_sender_id_fkey(id, name, username, image)
        `)
        .eq("chat_id", chatId)
        .neq("sender_id", session.user.id) // Only messages not sent by current user
        .order("created_at", { ascending: false })
        .limit(10)

      if (lastClearedAt) {
        query = query.gt("created_at", lastClearedAt)
      }

      const { data: unreadMessages, error: messagesError } = await query

      if (messagesError) {
        console.error(`Error fetching messages for chat ${chatId}:`, messagesError)
        continue
      }

      if (unreadMessages && unreadMessages.length > 0) {
        // Get the other user for this chat
        const { data: otherParticipant } = await admin
          .from("chat_participants")
          .select(`
            user:users!chat_participants_user_id_fkey(id, name, username, image)
          `)
          .eq("chat_id", chatId)
          .neq("user_id", session.user.id)
          .single()

        const otherUser = otherParticipant?.user
        const chatName = otherUser?.name || otherUser?.username || 'Unknown User'
        
        notifications.push({
          chatId,
          chatName,
          otherUser,
          unreadCount: unreadMessages.length,
          lastMessage: unreadMessages[0], // Most recent unread message
          allUnreadMessages: unreadMessages
        })
      }
    }

    // Sort by most recent unread message
    notifications.sort((a, b) => 
      new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()
    )

    return NextResponse.json(notifications)
  } catch (error) {
    console.error("[v0] Error fetching notification messages:", error)
    return NextResponse.json({ error: "Failed to fetch notification messages" }, { status: 500 })
  }
}

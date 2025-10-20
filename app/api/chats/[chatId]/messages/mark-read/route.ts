import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Mark messages as read
 * POST /api/chats/[chatId]/messages/mark-read
 * 
 * Marks all messages in a chat (not sent by current user) as read
 * This happens when:
 * - User opens/views the chat
 * - User scrolls to see the messages
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await getSupabaseServerClient()

    // Mark messages as read using database function
    const { data, error } = await supabase.rpc('mark_messages_read', {
      p_chat_id: chatId,
      p_user_id: session.user.id
    })

    if (error) {
      console.error('Error marking messages as read:', error)
      return NextResponse.json(
        { error: "Failed to mark messages as read" },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true,
      updated: data || 0
    })
  } catch (error) {
    console.error('Error in mark-read API:', error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


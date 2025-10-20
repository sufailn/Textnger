import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Mark messages as delivered
 * POST /api/chats/[chatId]/messages/mark-delivered
 * 
 * Marks all messages in a chat (not sent by current user) as delivered
 * This happens when:
 * - User comes online
 * - User's device connects to internet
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

    // Mark messages as delivered using database function
    const { data, error } = await supabase.rpc('mark_messages_delivered', {
      p_chat_id: chatId,
      p_user_id: session.user.id
    })

    if (error) {
      console.error('Error marking messages as delivered:', error)
      return NextResponse.json(
        { error: "Failed to mark messages as delivered" },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true,
      updated: data || 0
    })
  } catch (error) {
    console.error('Error in mark-delivered API:', error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


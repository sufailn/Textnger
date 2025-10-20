import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { chatId } = await request.json()
    const admin = getSupabaseAdminClient()

    if (chatId) {
      // Mark specific chat as read
      const { error } = await admin
        .from("chat_participants")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("chat_id", chatId)
        .eq("user_id", session.user.id)

      if (error) throw error
    } else {
      // Mark all chats as read
      const { error } = await admin
        .from("chat_participants")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("user_id", session.user.id)

      if (error) throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error marking messages as read:", error)
    return NextResponse.json({ error: "Failed to mark messages as read" }, { status: 500 })
  }
}

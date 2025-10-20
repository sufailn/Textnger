import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { chatId } = await params
    const admin = getSupabaseAdminClient()

    // Check if user is participant in the chat
    const { data: participant } = await admin
      .from("chat_participants")
      .select("user_id")
      .eq("chat_id", chatId)
      .eq("user_id", session.user.id)
      .single()

    if (!participant) {
      return NextResponse.json({ error: "Not authorized to clear this chat" }, { status: 403 })
    }

    // Permanently delete all messages from the database
    const { error: deleteError } = await admin
      .from("messages")
      .delete()
      .eq("chat_id", chatId)

    if (deleteError) throw deleteError

    // Also reset the last_cleared_at timestamp
    const { error: updateError } = await admin
      .from("chat_participants")
      .update({ last_cleared_at: new Date().toISOString() })
      .eq("chat_id", chatId)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error clearing chat:", error)
    return NextResponse.json({ error: "Failed to clear chat" }, { status: 500 })
  }
}

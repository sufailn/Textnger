import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function DELETE(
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
      return NextResponse.json({ error: "Not authorized to delete this chat" }, { status: 403 })
    }

    // Delete the chat (cascade will delete participants and messages)
    const { error } = await admin
      .from("chats")
      .delete()
      .eq("id", chatId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting chat:", error)
    return NextResponse.json({ error: "Failed to delete chat" }, { status: 500 })
  }
}

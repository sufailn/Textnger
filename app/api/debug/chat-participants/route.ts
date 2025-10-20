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

    // Get all chat participants for the current user
    const { data: participants, error } = await admin
      .from("chat_participants")
      .select(`
        chat_id,
        is_hidden,
        last_seen_at,
        last_cleared_at,
        chats!inner(
          id,
          created_at,
          updated_at
        )
      `)
      .eq("user_id", session.user.id)

    if (error) throw error

    return NextResponse.json({ 
      participants,
      userId: session.user.id 
    })
  } catch (error) {
    console.error("[v0] Error fetching chat participants:", error)
    return NextResponse.json({ error: "Failed to fetch chat participants" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function POST() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const admin = getSupabaseAdminClient()
    
    // Update last_active_at timestamp
    await admin
      .from("users")
      .update({ last_active_at: new Date().toISOString() })
      .eq("id", session.user.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error updating presence:", error)
    return NextResponse.json({ error: "Failed to update presence" }, { status: 500 })
  }
}

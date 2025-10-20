import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { userId } = await params
    const admin = getSupabaseAdminClient()

    // Get user's last_active_at timestamp
    const { data: user, error } = await admin
      .from("users")
      .select("last_active_at")
      .eq("id", userId)
      .single()

    if (error) throw error

    return NextResponse.json({
      last_active_at: user?.last_active_at || null,
    })
  } catch (error) {
    console.error("[v0] Error fetching user presence:", error)
    return NextResponse.json(
      { error: "Failed to fetch presence" },
      { status: 500 }
    )
  }
}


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

    const subscription = await request.json()
    const admin = getSupabaseAdminClient()

    // Store push subscription in database
    const { error } = await admin
      .from("push_subscriptions")
      .upsert({
        user_id: session.user.id,
        subscription: subscription,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error subscribing to push notifications:", error)
    return NextResponse.json({ error: "Failed to subscribe to notifications" }, { status: 500 })
  }
}

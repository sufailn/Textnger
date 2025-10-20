import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q")?.trim()

    const admin = getSupabaseAdminClient()
    let users
    if (query && query.length > 0) {
      const { data, error } = await admin
        .from("users")
        .select("id, email, name, username, image, created_at")
        .or(`username.ilike.%${query}%,name.ilike.%${query}%,email.ilike.%${query}%`)
        .order("created_at", { ascending: false })

      if (error) throw error
      users = data
    } else {
      const { data, error } = await admin
        .from("users")
        .select("id, email, name, username, image, created_at")
        .order("created_at", { ascending: false })

      if (error) throw error
      users = data
    }

    // Filter out current user
    const filteredUsers = users.filter((user) => user.id !== session.user.id)

    return NextResponse.json(filteredUsers)
  } catch (error) {
    console.error("[v0] Error searching users:", error)
    return NextResponse.json({ error: "Failed to search users" }, { status: 500 })
  }
}

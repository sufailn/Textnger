import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getUserChats, findOrCreateDirectChat } from "@/lib/db/chats"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const chats = await getUserChats(session.user.id)
    return NextResponse.json(chats)
  } catch (error) {
    console.error("[v0] Error fetching chats:", error)
    // Return empty array instead of error to prevent frontend crashes
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { otherUserId } = await request.json()

    if (!otherUserId) {
      return NextResponse.json({ error: "Missing otherUserId" }, { status: 400 })
    }

    const chatId = await findOrCreateDirectChat(session.user.id, otherUserId)
    if (!chatId) {
      return NextResponse.json({ error: "Chat not created" }, { status: 500 })
    }
    return NextResponse.json({ chatId })
  } catch (error) {
    console.error("[v0] Error creating chat:", error)
    return NextResponse.json({ error: "Failed to create chat" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { toggleChatHidden } from "@/lib/db/chats"

export async function POST(request: NextRequest, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { chatId } = await params
    const { isHidden } = await request.json()

    await toggleChatHidden(chatId, session.user.id, isHidden)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error toggling chat hidden:", error)
    return NextResponse.json({ error: "Failed to toggle chat hidden" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ 
        error: "Unauthorized", 
        details: "No session found",
        session: session 
      }, { status: 401 })
    }

    const { otherUserId } = await request.json()

    if (!otherUserId) {
      return NextResponse.json({ 
        error: "Missing otherUserId",
        received: { otherUserId }
      }, { status: 400 })
    }

    // Simple chat creation without database
    const chatId = `debug-chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    return NextResponse.json({ 
      success: true,
      chatId,
      message: "Debug chat created successfully",
      session: {
        userId: session.user.id,
        email: session.user.email
      }
    })
  } catch (error) {
    console.error("[DEBUG] Error creating chat:", error)
    return NextResponse.json({ 
      error: "Failed to create chat",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

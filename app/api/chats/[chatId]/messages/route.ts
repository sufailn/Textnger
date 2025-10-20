import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getChatMessages, sendMessage } from "@/lib/db/chats"

export async function GET(request: NextRequest, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { chatId } = await params
    
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Request timeout')), 8000)
    )
    
    const messagesPromise = getChatMessages(chatId, session.user.id)
    
    const messages = await Promise.race([messagesPromise, timeoutPromise])
    
    return NextResponse.json(messages, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    })
  } catch (error) {
    console.error("[v0] Error fetching messages:", error)
    return NextResponse.json({ 
      error: "Failed to fetch messages",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { chatId } = await params
    const { content, messageType } = await request.json()

    console.log('POST /api/chats/[chatId]/messages:', { chatId, content, messageType, userId: session.user.id })

    if (!content || !messageType) {
      return NextResponse.json({ 
        error: "Missing content or messageType",
        received: { content, messageType }
      }, { status: 400 })
    }

    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Send message timeout')), 5000)
    )
    
    const sendPromise = sendMessage(chatId, session.user.id, content, messageType)
    
    const message = await Promise.race([sendPromise, timeoutPromise])
    
    console.log('Message sent successfully:', message)
    return NextResponse.json(message)
  } catch (error) {
    console.error("[v0] Error sending message:", error)
    return NextResponse.json({ 
      error: "Failed to send message",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

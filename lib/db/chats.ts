import { getSupabaseServerClient } from "../supabase/server"
import { getSupabaseAdminClient } from "../supabase/admin"

export interface Chat {
  id: string
  created_at: string
  updated_at: string
}

export interface ChatParticipant {
  id: string
  chat_id: string
  user_id: string
  is_hidden: boolean
  joined_at: string
}

export interface Message {
  id: string
  chat_id: string
  sender_id: string
  content: string
  message_type: "text" | "image" | "link"
  created_at: string
}

export interface ChatWithDetails extends Chat {
  participants: (ChatParticipant & { user: { id: string; name: string; username: string; image: string | null } })[]
  last_message?: Message & { sender: { name: string; username: string } }
  unread_count?: number
}

export async function getUserChats(userId: string) {
  const admin = getSupabaseAdminClient()

  // Get all chats where user is a participant (visible only)
  const { data: userChatParticipants, error: participantsError } = await admin
    .from("chat_participants")
    .select(
      `
      *,
      chat:chats(*)
    `,
    )
    .eq("user_id", userId)
    .eq("is_hidden", false)

  if (participantsError) throw participantsError

  if (!userChatParticipants || userChatParticipants.length === 0) {
    return []
  }

  // Collect chat ids
  const chatIds = Array.from(
    new Set(
      userChatParticipants
        .map((p) => (p.chat as unknown as Chat).id)
        .filter(Boolean),
    ),
  ) as string[]

  // Batch fetch all participants for these chats with user profile
  const { data: allParticipants, error: allParticipantsError } = await admin
    .from("chat_participants")
    .select(
      `
      *,
      user:users(id, name, username, image)
    `,
    )
    .in("chat_id", chatIds)

  if (allParticipantsError) throw allParticipantsError

  // Batch fetch recent messages for these chats; we'll pick the latest per chat in memory
  const { data: messagesDesc, error: messagesError } = await admin
    .from("messages")
    .select(
      `
      *,
      sender:users!messages_sender_id_fkey(name, username)
    `,
    )
    .in("chat_id", chatIds)
    .order("created_at", { ascending: false })

  if (messagesError) throw messagesError

  // Build a map: chatId -> last message
  const lastMessageByChat = new Map<string, any>()
  for (const m of messagesDesc || []) {
    if (!lastMessageByChat.has(m.chat_id)) {
      lastMessageByChat.set(m.chat_id, m)
    }
  }

  // Group participants by chatId
  const participantsByChat = new Map<string, any[]>()
  for (const p of allParticipants || []) {
    const list = participantsByChat.get(p.chat_id) || []
    list.push(p)
    participantsByChat.set(p.chat_id, list)
  }

  // Assemble results
  const chatsWithDetails: ChatWithDetails[] = userChatParticipants.map((p) => {
    const chat = p.chat as unknown as Chat
    return {
      ...chat,
      participants: (participantsByChat.get(chat.id) || []) as any,
      last_message: (lastMessageByChat.get(chat.id) || undefined) as any,
    }
  })

  // Sort by last message time
  chatsWithDetails.sort((a, b) => {
    const aTime = a.last_message?.created_at || a.updated_at
    const bTime = b.last_message?.created_at || b.updated_at
    return new Date(bTime).getTime() - new Date(aTime).getTime()
  })

  return chatsWithDetails
}

export async function createChat(participantIds: string[]) {
  const admin = getSupabaseAdminClient()

  // Create chat
  const { data: chat, error: chatError } = await admin.from("chats").insert({}).select().single()

  if (chatError) throw chatError

  // Add participants
  const participants = participantIds.map((userId) => ({
    chat_id: chat.id,
    user_id: userId,
  }))

  const { error: participantsError } = await admin.from("chat_participants").insert(participants)

  if (participantsError) throw participantsError

  return chat
}

export async function findOrCreateDirectChat(userId1: string, userId2: string) {
  const admin = getSupabaseAdminClient()

  // Robust approach: intersect chat ids and verify exactly two participants
  const { data: user1Chats, error: u1Err } = await admin
    .from("chat_participants")
    .select("chat_id")
    .eq("user_id", userId1)

  const { data: user2Chats, error: u2Err } = await admin
    .from("chat_participants")
    .select("chat_id")
    .eq("user_id", userId2)

  if (u1Err || u2Err) {
    throw u1Err || u2Err
  }

  if (user1Chats && user2Chats) {
    const commonChatIds = user1Chats
      .filter((c1) => user2Chats.some((c2) => c2.chat_id === c1.chat_id))
      .map((c) => c.chat_id)

    for (const chatId of commonChatIds) {
      const { data: participants, error: pErr } = await admin
        .from("chat_participants")
        .select("*")
        .eq("chat_id", chatId)

      if (pErr) throw pErr
      if (participants && participants.length === 2) {
        return chatId
      }
    }
  }

  // No existing chat found, create new one
  const chat = await createChat([userId1, userId2])
  return chat.id
}

export async function getChatDetails(chatId: string) {
  const admin = getSupabaseAdminClient()

  // Participants with profiles
  const { data: participants, error: pErr } = await admin
    .from("chat_participants")
    .select(
      `
      *,
      user:users(id, name, username, image)
    `,
    )
    .eq("chat_id", chatId)

  if (pErr) throw pErr

  // Last message
  const { data: lastMessage } = await admin
    .from("messages")
    .select(
      `
      *,
      sender:users!messages_sender_id_fkey(name, username)
    `,
    )
    .eq("chat_id", chatId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single()

  // Chat row
  const { data: chat } = await admin.from("chats").select("*").eq("id", chatId).single()

  return {
    ...(chat as any),
    participants: (participants as any) || [],
    last_message: (lastMessage as any) || undefined,
  } as ChatWithDetails
}

export async function getChatMessages(chatId: string, userId?: string) {
  const admin = getSupabaseAdminClient()

  try {
    // First, check if chat exists and user has access
    const { data: chatExists, error: chatExistsError } = await admin
      .from("chat_participants")
      .select("id")
      .eq("chat_id", chatId)
      .eq("user_id", userId)
      .single()

    if (chatExistsError || !chatExists) {
      console.error('Chat access check failed:', { chatId, userId, error: chatExistsError })
      throw new Error("Chat not found or access denied")
    }

    // Get last_cleared_at if userId provided
    let lastClearedAt: string | null = null
    if (userId) {
      const { data: participant } = await admin
        .from("chat_participants")
        .select("last_cleared_at")
        .eq("chat_id", chatId)
        .eq("user_id", userId)
        .single()

      lastClearedAt = participant?.last_cleared_at || null
    }

    // Build optimized query
    let query = admin
      .from("messages")
      .select(
        `
        id,
        content,
        message_type,
        created_at,
        sender_id,
        sender:users!messages_sender_id_fkey(id, name, username, image)
      `,
      )
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true })
      .limit(100) // Limit to last 100 messages for performance

    // Apply last_cleared_at filter if exists
    if (lastClearedAt) {
      query = query.gt("created_at", lastClearedAt)
    }

    const { data, error } = await query

    if (error) throw error
    
    return data as (Message & { sender: { id: string; name: string; username: string; image: string | null } })[]
  } catch (error) {
    console.error("Error in getChatMessages:", error)
    throw error
  }
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  content: string,
  messageType: Message["message_type"],
) {
  const admin = getSupabaseAdminClient()

  try {
    console.log('Sending message to database:', { chatId, senderId, content, messageType })

    // First, verify the user is a participant in this chat
    const { data: participant, error: participantError } = await admin
      .from("chat_participants")
      .select("id")
      .eq("chat_id", chatId)
      .eq("user_id", senderId)
      .single()

    if (participantError || !participant) {
      throw new Error("User is not a participant in this chat")
    }

    // Insert the message
    const { data, error } = await admin
      .from("messages")
      .insert({
        chat_id: chatId,
        sender_id: senderId,
        content,
        message_type: messageType,
      })
      .select(`
        id,
        content,
        message_type,
        created_at,
        sender_id,
        chat_id
      `)
      .single()

    if (error) {
      console.error('Database error inserting message:', error)
      throw error
    }

    console.log('Message inserted successfully:', data)

    // Update chat's updated_at timestamp
    await admin.from("chats").update({ updated_at: new Date().toISOString() }).eq("id", chatId)

    return data as Message
  } catch (error) {
    console.error('Error in sendMessage function:', error)
    throw error
  }
}

export async function toggleChatHidden(chatId: string, userId: string, isHidden: boolean) {
  const admin = getSupabaseAdminClient()

  const { error } = await admin
    .from("chat_participants")
    .update({ is_hidden: isHidden })
    .eq("chat_id", chatId)
    .eq("user_id", userId)

  if (error) throw error
}

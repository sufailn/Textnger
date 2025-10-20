"use client"

import { getSupabaseBrowserClient } from "./client"
import type { RealtimeChannel } from "@supabase/supabase-js"

export function subscribeToMessages(chatId: string, onMessage: (message: any) => void): RealtimeChannel {
  const supabase = getSupabaseBrowserClient()

  const channel = supabase
    .channel(`chat:${chatId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `chat_id=eq.${chatId}` },
      (payload: { new: any }) => {
        onMessage(payload.new)
      },
    )
    .subscribe()

  return channel
}

export function unsubscribeFromMessages(channel: RealtimeChannel) {
  channel.unsubscribe()
}

"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { IoSend, IoImage, IoRefresh } from "react-icons/io5"
import { useSession } from "next-auth/react"

interface MessageInputProps {
  chatId: string
  onMessageSent?: () => void
}

export function MessageInput({ chatId, onMessageSent }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { data: session } = useSession()

  const handleSend = async () => {
    if (!message.trim() || isSending) return

    const messageContent = message.trim()
    setMessage("") // Clear input immediately for better UX
    setIsSending(true)
    
    try {
      // Detect if message contains a URL
      const urlRegex = /(https?:\/\/[^\s]+)/g
      const hasUrl = urlRegex.test(messageContent)

      await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: messageContent,
          messageType: hasUrl ? "link" : "text",
        }),
      })

      onMessageSent?.()
    } catch (error) {
      console.error("[v0] Error sending message:", error)
      setMessage(messageContent) // Restore message on error
    } finally {
      setIsSending(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingImage(true)
    try {
      // Upload to Vercel Blob
      const response = await fetch(`/api/upload?filename=${file.name}`, {
        method: "POST",
        body: file,
      })

      const { url } = await response.json()

      // Send image URL as message
      await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: url,
          messageType: "image",
        }),
      })

      onMessageSent?.()
    } catch (error) {
      console.error("[v0] Error uploading image:", error)
    } finally {
      setIsUploadingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t bg-card p-4">
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
          disabled={isUploadingImage}
        />
        <Button
          variant="outline"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingImage}
          className="flex-shrink-0"
        >
          {isUploadingImage ? <IoRefresh className="h-4 w-4 animate-spin" /> : <IoImage className="h-4 w-4" />}
        </Button>
        <Textarea
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[44px] max-h-32 resize-none"
          rows={1}
        />
        <Button onClick={handleSend} disabled={!message.trim() || isSending} size="icon" className="flex-shrink-0">
          {isSending ? <IoRefresh className="h-4 w-4 animate-spin" /> : <IoSend className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

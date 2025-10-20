"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

export default function TestChatPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string>("")

  const testChatCreation = async () => {
    if (!session?.user?.id) {
      setResult("No session found")
      return
    }

    setLoading(true)
    setResult("Testing chat creation...")

    try {
      // Test with a dummy user ID
      const response = await fetch("/api/debug/create-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: "test-user-123" }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setResult(`✅ Success! Chat ID: ${data.chatId}`)
        // Try to navigate to the chat
        router.push(`/chat/${data.chatId}`)
      } else {
        setResult(`❌ Error: ${JSON.stringify(data, null, 2)}`)
      }
    } catch (error) {
      setResult(`❌ Network Error: ${error instanceof Error ? error.message : "Unknown error"}`)
    } finally {
      setLoading(false)
    }
  }

  const testRegularChatCreation = async () => {
    if (!session?.user?.id) {
      setResult("No session found")
      return
    }

    setLoading(true)
    setResult("Testing regular chat creation...")

    try {
      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: "test-user-123" }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setResult(`✅ Success! Chat ID: ${data.chatId}`)
        router.push(`/chat/${data.chatId}`)
      } else {
        setResult(`❌ Error: ${JSON.stringify(data, null, 2)}`)
      }
    } catch (error) {
      setResult(`❌ Network Error: ${error instanceof Error ? error.message : "Unknown error"}`)
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return <div className="p-8">Loading...</div>
  }

  if (!session) {
    return <div className="p-8">Please sign in first</div>
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Chat Creation Test</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-gray-100 rounded">
          <h2 className="font-semibold mb-2">Session Info:</h2>
          <pre className="text-sm">{JSON.stringify(session, null, 2)}</pre>
        </div>

        <div className="space-y-2">
          <button
            onClick={testChatCreation}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Testing..." : "Test Debug Chat Creation"}
          </button>

          <button
            onClick={testRegularChatCreation}
            disabled={loading}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 ml-2"
          >
            {loading ? "Testing..." : "Test Regular Chat Creation"}
          </button>
        </div>

        {result && (
          <div className="p-4 bg-gray-100 rounded">
            <h3 className="font-semibold mb-2">Result:</h3>
            <pre className="text-sm whitespace-pre-wrap">{result}</pre>
          </div>
        )}
      </div>
    </div>
  )
}

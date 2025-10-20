import type { NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { getSupabaseServerClient } from "./supabase/server"
import { getSupabaseAdminClient } from "./supabase/admin"
// Environment validation removed to prevent client-side errors

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  debug: process.env.NODE_ENV === 'development',
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const supabase = await getSupabaseServerClient()
          const admin = getSupabaseAdminClient()

          // Check if user exists
          const { data: existingUser } = await supabase.from("users").select("*").eq("email", user.email).single()

          if (!existingUser) {
            // Generate a unique username from email
            const baseUsername = user.email?.split("@")[0] || "user"
            let username = baseUsername
            let counter = 1

            // Check if username exists and increment until unique
            while (true) {
              const { data } = await supabase.from("users").select("username").eq("username", username).single()

              if (!data) break
              username = `${baseUsername}${counter}`
              counter++
            }

            // Create new user using admin client to bypass RLS
            await admin.from("users").insert({
              email: user.email,
              name: user.name,
              username,
              image: user.image,
            })
          }
        } catch (error) {
          console.error('Error in signIn callback:', error)
          // Don't block sign-in if user creation fails
        }
      }
      return true
    },
    async session({ session }) {
      if (session.user?.email) {
        try {
          const admin = getSupabaseAdminClient()
          const { data: userData } = await admin
            .from("users")
            .select("id, username")
            .eq("email", session.user.email)
            .single()

          if (userData) {
            session.user.id = userData.id
            session.user.username = userData.username
          }
        } catch (error) {
          console.error('Error in session callback:', error)
          // Return session without additional data if lookup fails
        }
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
}

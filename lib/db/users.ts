import { getSupabaseServerClient } from "../supabase/server"

export interface User {
  id: string
  email: string
  name: string
  username: string
  image: string | null
  created_at: string
}

export async function getAllUsers() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data as User[]
}

export async function searchUsers(query: string) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .or(`username.ilike.%${query}%,name.ilike.%${query}%,email.ilike.%${query}%`)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data as User[]
}

export async function getUserById(userId: string) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("users").select("*").eq("id", userId).single()

  if (error) throw error
  return data as User
}

export async function getUserByEmail(email: string) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("users").select("*").eq("email", email).single()

  if (error) throw error
  return data as User
}

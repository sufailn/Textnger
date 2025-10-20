import { createClient } from "@supabase/supabase-js"

// Server-only: uses service role key to bypass RLS for trusted operations
export function getSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, serviceKey)
}



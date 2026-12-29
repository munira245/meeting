import { createClient } from "@supabase/supabase-js";

// Both values are public by design: every visitor's browser receives them.
// The rules in Supabase decide what this key may do. Never put a secret key here.
const PROJECT_URL = "https://wafpayuqwououlgjwvzu.supabase.co";
const PUBLISHABLE_KEY = "sb_publishable_qEr-7BgBfF4Abd03dBrGuA__KfsuUJi";

export const supabase = createClient(PROJECT_URL, PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Gives the rows, or throws so the caller can show that something went wrong. */
export async function rowsOf<Row>(query: PromiseLike<{ data: unknown; error: unknown }>) {
  const { data, error } = await query;
  if (error) throw error;
  return data as Row[];
}

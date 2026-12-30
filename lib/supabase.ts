import { createClient } from "@supabase/supabase-js";

// Both values come from .env.local on this computer, and from the project settings on Vercel.
// They are public by design: every visitor's browser receives them.
// The rules in Supabase decide what this key may do. Never use a secret key here.
const PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!PROJECT_URL || !PUBLISHABLE_KEY)
  throw new Error("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local or Vercel.");

// The person stays signed in on this browser. The server never signs in.
const inBrowser = typeof window !== "undefined";

export const supabase = createClient(PROJECT_URL, PUBLISHABLE_KEY, {
  auth: { persistSession: inBrowser, autoRefreshToken: inBrowser, detectSessionInUrl: false },
});

/** Gives the rows, or throws so the caller can show that something went wrong. */
export async function rowsOf<Row>(query: PromiseLike<{ data: unknown; error: unknown }>) {
  const { data, error } = await query;
  if (error) throw error;
  return data as Row[];
}

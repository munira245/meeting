import type { AuthError } from "@supabase/supabase-js";
import type { TextKey } from "./i18n";
import { deletePhotoFile } from "./photo";
import { rowsOf, supabase } from "./supabase";

export type Profile = { id: string; email: string; name: string; department: number; phone: string; manager: boolean; photoAt: string | null; notificationsSeenAt: string };
export type SignUpInput = { name: string; email: string; password: string; department: number; phone: string };

export const PASSWORD_MIN = 8;
export const PHONE_LENGTH = 8;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Keeps digits only, and turns Arabic digits into the ones we save. */
export const cleanPhone = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\D/g, "")
    .slice(0, PHONE_LENGTH);

/** Says in plain words why Supabase refused. */
function problemOf(error: AuthError): TextKey {
  switch (error.code) {
    case "invalid_credentials":
      return "signInWrong";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "emailTaken";
    case "email_address_invalid":
    case "validation_failed":
      return "emailRefused";
    case "weak_password":
      return "passwordWeak";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "tooManyTries";
    default:
      return "saveFailed";
  }
}

/** Both answer null when the person is signed in. Otherwise they give the message to show. */
export async function signIn(email: string, password: string): Promise<TextKey | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error && problemOf(error);
}

export async function signUp({ name, email, password, department, phone }: SignUpInput): Promise<TextKey | null> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    // Supabase uses these to make the row in the profiles table.
    options: { data: { name: name.trim(), department_id: department, phone } },
  });
  if (error) return problemOf(error);
  // No session means that Supabase still asks for the email to be confirmed.
  return data.session ? null : "emailNotConfirmed";
}

export async function loadProfile(id: string, email: string): Promise<Profile | null> {
  const rows = await rowsOf<{ name: string; department_id: number; phone: string; is_manager: boolean; photo_at: string | null; notifications_seen_at: string }>(
    supabase.from("profiles").select("name, department_id, phone, is_manager, photo_at, notifications_seen_at").eq("id", id),
  );
  if (!rows.length) return null;
  const [row] = rows;
  return {
    id,
    email,
    name: row.name,
    department: row.department_id,
    phone: row.phone,
    manager: row.is_manager,
    photoAt: row.photo_at,
    notificationsSeenAt: row.notifications_seen_at,
  };
}

export async function saveProfile(id: string, name: string, phone: string) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ name: name.trim(), phone })
    .eq("id", id)
    .select("id");
  return !error && data.length === 1;
}

export async function saveNotificationsSeen(id: string, seenAt: string) {
  await supabase.from("profiles").update({ notifications_seen_at: seenAt }).eq("id", id);
}

/** Signs out on this device only. */
export const signOut = () => supabase.auth.signOut({ scope: "local" });

export async function deleteAccount(id: string) {
  if (!(await deletePhotoFile(id))) return false;
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return false;
  await signOut();
  return true;
}

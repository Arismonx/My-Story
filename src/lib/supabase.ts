import { createClient, type AuthError, type SupabaseClient } from "@supabase/supabase-js";

// Inlined at build time. When either is missing, sync is turned off and the
// app stays purely local. Trimmed because a value pasted into a CI variable
// can carry a trailing newline, which makes every request fail with 401 (#5).
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

export const syncEnabled = Boolean(URL && ANON_KEY);

let client: SupabaseClient | null = null;

/** Lazily created browser client, or null when sync is not configured. */
export function getSupabase(): SupabaseClient | null {
  if (!syncEnabled || typeof window === "undefined") return null;
  client ??= createClient(URL!, ANON_KEY!, {
    auth: { persistSession: true, detectSessionInUrl: true, flowType: "implicit" },
  });
  return client;
}

/** Where the magic link sends the user back to (works under the Pages basePath). */
export function authRedirectUrl() {
  return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`;
}

/** Thai message for a failed "send sign-in link" request. */
export function signInErrorMessage(error: AuthError): string {
  const code = error.code ?? "";
  if (error.name === "AuthRetryableFetchError" || error.status === 0) {
    return "เชื่อมต่อไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่";
  }
  if (error.status === 429 || code.startsWith("over_")) {
    return "ส่งลิงก์บ่อยเกินไป รอสักครู่แล้วลองใหม่";
  }
  if (error.status === 401 || error.status === 403 || /api key/i.test(error.message)) {
    return "ระบบซิงค์ตั้งค่าไม่ถูกต้อง แจ้งผู้ดูแลแอป";
  }
  if (code === "email_address_invalid" || code === "validation_failed") {
    return "อีเมลไม่ถูกต้อง";
  }
  return "ส่งลิงก์ไม่สำเร็จ ลองใหม่อีกครั้ง";
}

/**
 * Reads an auth error that Supabase put in the URL hash when the user opened
 * a magic link (e.g. expired or already used), returns a Thai message for it
 * and removes the hash so a reload does not show it again. Null when none.
 */
export function takeLinkError(): string | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const error = params.get("error");
  const code = params.get("error_code");
  if (!error && !code) return null;
  console.error(`sign-in link failed: [${code ?? error}] ${params.get("error_description") ?? ""}`);
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", pathname + search);
  return code === "otp_expired"
    ? "ลิงก์หมดอายุหรือถูกใช้ไปแล้ว ขอลิงก์ใหม่"
    : "เข้าสู่ระบบไม่สำเร็จ ขอลิงก์ใหม่";
}

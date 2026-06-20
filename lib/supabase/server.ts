import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function getSession(): Promise<{ access_token: string; refresh_token: string } | null> {
  const store = await cookies();
  const cookie = store.getAll().find((c) => c.name.endsWith("-auth-token"));
  if (!cookie) return null;
  try {
    const b64 = cookie.value.replace("base64-", "");
    const buf = Buffer.from(b64, "base64").toString("utf-8");
    const parsed = JSON.parse(buf);
    if (parsed.access_token && parsed.refresh_token) {
      return { access_token: parsed.access_token, refresh_token: parsed.refresh_token };
    }
  } catch {}
  return null;
}

export async function getUser() {
  const session = await getSession();
  if (!session) return null;
  const res = await fetch(`${URL}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${session.access_token}`, apikey: ANON_KEY },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function createServerClient() {
  const session = await getSession();
  if (!session) return createClient(URL, ANON_KEY);

  const client = createClient(URL, ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Use setSession for proper RLS — this is more reliable than global headers
  const { error } = await client.auth.setSession(session);
  if (error) {
    console.error("setSession failed:", error.message);
    return createClient(URL, ANON_KEY); // fallback to anonymous
  }

  return client;
}

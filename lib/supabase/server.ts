import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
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
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${session.access_token}`, apikey: ANON_KEY },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function createServerClient() {
  const session = await getSession();
  if (!session) return createClient(SUPABASE_URL, ANON_KEY);

  const client = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await client.auth.setSession(session);
  if (error) {
    console.error("createServerClient setSession failed:", error.message);
    return createClient(SUPABASE_URL, ANON_KEY); // fallback: anonymous
  }

  return client;
}

// Read profile with service role (bypasses RLS — only for server-side use)
export async function getProfile(userId: string) {
  const client = createAdminClient();
  const { data } = await client.from("profiles").select("role, name").eq("id", userId).single();
  return data;
}

// Admin client — service role, bypasses RLS. Used for cross-user queries on server.
function createAdminClient() {
  return createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// Simple query helper using direct REST API — most reliable approach
export async function adminQuery<T = any>(table: string, params: Record<string, string> = {}): Promise<T[]> {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), {
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    },
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

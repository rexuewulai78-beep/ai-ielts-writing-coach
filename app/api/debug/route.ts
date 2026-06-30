import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const store = await cookies();
  const all = store.getAll();

  const authCookie = all.find((c) => c.name.endsWith("-auth-token"));

  const parseResult: any = { found: !!authCookie };

  if (authCookie) {
    parseResult.name = authCookie.name;
    parseResult.valueLen = authCookie.value.length;
    parseResult.preview = authCookie.value.substring(0, 60);

    try {
      const b64 = authCookie.value.replace("base64-", "");
      const rawJson = Buffer.from(b64, "base64").toString("utf-8");
      const parsed = JSON.parse(rawJson);
      parseResult.hasAccessToken = !!parsed.access_token;
      parseResult.userId = parsed.user?.id;

      // Call auth API
      if (parsed.access_token) {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`,
          {
            headers: {
              Authorization: `Bearer ${parsed.access_token}`,
              apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            },
          }
        );
        if (res.ok) {
          const userData = await res.json();
          parseResult.authApiResult = { id: userData.id, email: userData.email };
        } else {
          parseResult.authApiResult = { status: res.status };
        }
      }
    } catch (e: any) {
      parseResult.error = e.message;
    }
  }

  return NextResponse.json(parseResult);
}

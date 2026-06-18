"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/client";

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createBrowserClient();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user ?? null));
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push("/login");
  };

  return (
    <nav
      style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "var(--nav-bg)",
        backdropFilter: "saturate(180%) blur(20px)",
        WebkitBackdropFilter: "saturate(180%) blur(20px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center",
          gap: 28, height: 48, fontSize: 14, fontWeight: 500, padding: "0 24px",
        }}
      >
        <Link
          href="/"
          style={{ fontWeight: 700, color: "var(--blue)", fontSize: 15,
            letterSpacing: "-0.2px", textDecoration: "none" }}
        >
          IELTS Writing
        </Link>

        {user && (
          <>
            <Link
              href="/essays"
              style={{ color: pathname.startsWith("/essays") ? "var(--text)" : "var(--text-secondary)",
                textDecoration: "none", transition: "color 0.15s" }}
            >
              作文
            </Link>
            <Link
              href="/progress"
              style={{ color: pathname.startsWith("/progress") ? "var(--text)" : "var(--text-secondary)",
                textDecoration: "none", transition: "color 0.15s" }}
            >
              积累
            </Link>
          </>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          {user ? (
            <>
              <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>
                {user.email}
              </span>
              <button
                onClick={handleLogout}
                style={{ fontSize: 13, color: "var(--text-tertiary)", background: "none",
                  border: "none", cursor: "pointer", fontFamily: "inherit" }}
              >
                退出
              </button>
            </>
          ) : (
            <Link
              href="/login"
              style={{ color: "var(--blue)", textDecoration: "none", fontSize: 14 }}
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

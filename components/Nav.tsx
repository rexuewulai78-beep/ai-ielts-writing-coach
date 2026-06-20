"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export function Nav({ user }: { user: { id: string; email: string } | null }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    // Clear the Supabase auth cookie
    document.cookie = "sb-fprefgdbzcomjplslpyh-auth-token=; max-age=0; path=/";
    // Full page reload so the server re-renders without the cookie
    window.location.href = "/login";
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
            <Link href="/essays" style={linkStyle(pathname.startsWith("/essays"))}>作文</Link>
            <Link href="/progress" style={linkStyle(pathname.startsWith("/progress"))}>积累</Link>
            <Link href="/students" style={linkStyle(pathname.startsWith("/students"))}>学生</Link>
          </>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          {user ? (
            <>
              <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>{user.email}</span>
              <button onClick={handleLogout} style={logoutBtnStyle}>退出</button>
            </>
          ) : (
            <Link href="/login" style={{ color: "var(--blue)", textDecoration: "none", fontSize: 14 }}>
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function linkStyle(active: boolean): React.CSSProperties {
  return {
    color: active ? "var(--text)" : "var(--text-secondary)",
    textDecoration: "none", transition: "color 0.15s",
  };
}

const logoutBtnStyle: React.CSSProperties = {
  fontSize: 13, color: "var(--text-tertiary)", background: "none",
  border: "none", cursor: "pointer", fontFamily: "inherit",
};

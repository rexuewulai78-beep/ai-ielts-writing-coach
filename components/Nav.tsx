"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export function Nav({ user, role }: { user: { id: string; email: string } | null; role: string | null }) {
  const pathname = usePathname();
  const isTeacher = role === "teacher";

  const handleLogout = () => {
    document.cookie = "sb-fprefgdbzcomjplslpyh-auth-token=; max-age=0; path=/";
    window.location.href = "/login";
  };

  const linkClass = (path: string) =>
    `nav-link${pathname.startsWith(path) ? " active" : ""}`;

  return (
    <nav className="app-nav">
      <div className="app-nav-inner">
        <Link href="/" className="nav-brand">IELTS Writing</Link>

        {user && (
          <>
            <Link href="/review" className={linkClass("/review")}>复习</Link>
            <Link href="/essays" className={linkClass("/essays")}>作文</Link>
            <Link href="/progress" className={linkClass("/progress")}>积累</Link>
            {isTeacher && <Link href="/topics" className={linkClass("/topics")}>题库</Link>}
            {isTeacher && <Link href="/students" className={linkClass("/students")}>学生</Link>}
          </>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          {user ? (
            <>
              <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>{user.email}</span>
              <button onClick={handleLogout}
                style={{ fontSize: 13, color: "var(--text-tertiary)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                退出
              </button>
            </>
          ) : (
            <Link href="/login" className="nav-link">登录</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

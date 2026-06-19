import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "IELTS Writing Correction",
  description: "雅思写作批改 — AI 批改 + 老师审核 + 个人错题本",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();

  return (
    <html lang="zh" className="h-full antialiased">
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Nav user={user} />
        <main style={{ flex: 1, maxWidth: 1100, margin: "0 auto", padding: "48px 40px 80px", width: "100%" }}>
          {children}
        </main>
        <footer style={{ textAlign: "center", padding: "40px 24px", color: "var(--text-tertiary)", fontSize: 13 }}>
          IELTS Writing Correction &middot; 2026
        </footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "IELTS Writing Correction",
  description: "雅思写作批改",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="zh" className="h-full antialiased">
      <body style={{ minHeight:"100vh", display:"flex", flexDirection:"column" }}>
        <Nav user={user} />
        <main className="app-main">{children}</main>
        <footer className="app-footer">IELTS Writing Correction &middot; 2026</footer>
      </body>
    </html>
  );
}

import Link from "next/link";
import { getUser } from "@/lib/supabase/server";

const section = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 40,
  marginBottom: 24, boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function HomePage() {
  const user = await getUser();

  return (
    <div>
      {user ? (
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "1fr 1fr" }}>
          <DashboardCard href="/essays" icon={<EditIcon />} title="作文" subtitle="查看 · 提交 · 批改" />
          <DashboardCard href="/progress" icon={<StarIcon />} title="错题本" subtitle="语法 · 表达 · 思路" />
          <DashboardCard href="/topics" icon={<ListIcon />} title="题库" subtitle="管理写作题目" />
          <DashboardCard href="/essays/new" icon={<PlusIcon />} title="提交作文" subtitle="写一篇新的" />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", minHeight: "calc(100vh - 300px)", textAlign: "center" }}>
          <div style={{ ...section, padding: "64px 48px", textAlign: "center", maxWidth: 480 }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.5px", marginBottom: 8 }}>
              IELTS Writing Correction
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: 15, marginBottom: 40 }}>
              雅思写作批改 — AI 批改 + 老师审核 + 错题本
            </p>
            <Link href="/login" style={{
              display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12,
              padding: "28px 44px", borderRadius: "var(--radius)", border: "1px solid var(--border)",
              background: "var(--card)", textDecoration: "none", color: "var(--text)",
              boxShadow: "var(--shadow)", transition: "all 0.2s", minWidth: 200,
            }}>
              <span style={{ fontSize: 17, fontWeight: 600 }}>登录 / 注册</span>
              <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>开始写作练习</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardCard({ href, icon, title, subtitle }: {
  href: string; icon: React.ReactNode; title: string; subtitle: string;
}) {
  return (
    <Link href={href} style={{
      ...section, display: "flex", alignItems: "center", gap: 16, textDecoration: "none",
      color: "var(--text)", transition: "box-shadow 0.15s, transform 0.15s", marginBottom: 0,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 12, background: "var(--blue-light)",
        color: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.2px" }}>{title}</div>
        <div style={{ fontSize: 13, color: "var(--text-tertiary)", marginTop: 1 }}>{subtitle}</div>
      </div>
      <div style={{ marginLeft: "auto", color: "var(--text-tertiary)" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
      </div>
    </Link>
  );
}

function EditIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>;
}
function StarIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
}
function ListIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
}
function PlusIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
}

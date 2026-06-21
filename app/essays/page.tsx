import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";

const section = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 40,
  marginBottom: 24, boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function EssaysPage() {
  const user = await getUser();
  if (!user) return <AuthWall />;

  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  const isTeacher = profile?.role === "teacher";

  const query = supabase.from("essays")
    .select("*, profiles:student_id(name, email), topics:topic_id(title_zh)")
    .order("created_at", { ascending: false });
  const { data: essays } = isTeacher ? await query : await query.eq("student_id", user.id);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px" }}>
          {isTeacher ? "所有作文" : "我的作文"}
        </h1>
        {!isTeacher && (
          <Link href="/essays/new" style={{
            padding: "8px 18px", borderRadius: "var(--radius-sm)", background: "var(--blue)",
            color: "#fff", fontSize: 13, fontWeight: 600, textDecoration: "none",
          }}>提交作文</Link>
        )}
      </div>

      {(essays || []).length === 0 ? (
        <div style={{ ...section, textAlign: "center", padding: "60px 40px" }}>
          <p style={{ fontSize: 36, marginBottom: 12 }}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></p>
          <p style={{ color: "var(--text-tertiary)", fontSize: 14 }}>还没有作文</p>
          {!isTeacher && (
            <Link href="/essays/new" style={{ color: "var(--blue)", fontSize: 14, textDecoration: "none", marginTop: 8, display: "inline-block" }}>
              提交第一篇 →
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {essays!.map((e: any) => (
            <Link key={e.id} href={`/essays/${e.id}`} style={{
              ...section, display: "flex", alignItems: "center", gap: 16,
              padding: "18px 22px", marginBottom: 0, textDecoration: "none",
              color: "var(--text)", transition: "box-shadow 0.15s",
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.2px",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {e.title || e.topics?.title_zh || "无标题"}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-tertiary)", marginTop: 2 }}>
                  {isTeacher && e.profiles ? `${e.profiles.name || e.profiles.email} · ` : ""}
                  {new Date(e.created_at).toLocaleDateString("zh-CN")} · <StatusBadge status={e.status} />
                </div>
              </div>
              <span style={{ color: "var(--text-tertiary)", flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; c: string }> = {
    submitted: { bg: "var(--amber-light)", c: "var(--amber)" },
    correcting: { bg: "var(--blue-light)", c: "var(--blue)" },
    reviewing: { bg: "#f3e8ff", c: "#9333ea" },
    published: { bg: "var(--green-light)", c: "var(--green)" },
  };
  const labels: Record<string, string> = {
    submitted: "待批改", correcting: "批改中", reviewing: "审核中", published: "已发布",
  };
  const s = colors[status] || { bg: "#f4f4f5", c: "#71717a" };
  return (
    <span style={{
      display: "inline-block", padding: "1px 8px", borderRadius: 100,
      background: s.bg, color: s.c, fontSize: 11, fontWeight: 600,
    }}>{labels[status] || status}</span>
  );
}

function AuthWall() {
  return (
    <div style={{ ...section, textAlign: "center", padding: "80px 40px" }}>
      <p style={{ color: "var(--text-tertiary)", fontSize: 14 }}>
        请先 <Link href="/login" style={{ color: "var(--blue)", textDecoration: "none" }}>登录</Link>
      </p>
    </div>
  );
}

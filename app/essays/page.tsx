import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";
import { ChevronRight, DocIcon } from "@/components/Icons";

export default async function EssaysPage() {
  const user = await getUser();
  if (!user) return <AuthWall />;
  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  const isTeacher = profile?.role === "teacher";

  const query = supabase.from("essays").select("*, profiles:student_id(name, email), topics:topic_id(title_zh)").order("created_at", { ascending: false });
  const { data: essays } = isTeacher ? await query : await query.eq("student_id", user.id);

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
        <h1 className="page-title" style={{ marginBottom:0 }}>{isTeacher ? "所有作文" : "我的作文"}</h1>
        {!isTeacher && <Link href="/essays/new" className="btn btn-primary" style={{ textDecoration:"none" }}>提交作文</Link>}
      </div>
      <p className="page-subtitle">{isTeacher ? "学生提交的作文列表" : "你的写作练习记录"}</p>

      {(essays || []).length === 0 ? (
        <div className="section-card empty-state">
          <div className="empty-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
          <p>还没有作文</p>
          {!isTeacher && <Link href="/essays/new" style={{ color:"var(--blue)", textDecoration:"none", marginTop:8, display:"inline-block", fontSize:14 }}>提交第一篇</Link>}
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {essays!.map((e: any) => (
            <Link key={e.id} href={`/essays/${e.id}`} className="essay-row">
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:15, fontWeight:600, letterSpacing:"-0.2px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{e.title || e.topics?.title_zh || "无标题"}</div>
                <div style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:2 }}>
                  {isTeacher && e.profiles ? `${e.profiles.name || e.profiles.email} · ` : ""}
                  {new Date(e.created_at).toLocaleDateString("zh-CN")} · <StatusBadge status={e.status} />
                </div>
              </div>
              <ChevronRight />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const m: Record<string,string> = { submitted:"amber", correcting:"blue", reviewing:"purple", published:"green" };
  const t: Record<string,string> = { submitted:"待批改", correcting:"批改中", reviewing:"审核中", published:"已发布" };
  return <span className={`badge ${m[status] || "blue"}`}>{t[status] || status}</span>;
}
function AuthWall() {
  return <div className="section-card empty-state"><p>请先 <Link href="/login" style={{ color:"var(--blue)", textDecoration:"none" }}>登录</Link></p></div>;
}

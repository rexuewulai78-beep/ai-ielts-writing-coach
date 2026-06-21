import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function StudentEssaysPage({ params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params;
  const user = await getUser();
  if (!user) return <AuthWall />;

  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  const isTeacher = profile?.role === "teacher";
  if (!isTeacher && user.id !== studentId) return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>无权访问</p></div>;

  const { data: student } = await supabase.from("profiles").select("name, email").eq("id", studentId).single();
  const { data: essays } = await supabase.from("essays")
    .select("*, topics:topic_id(title_zh), corrections(*), versions:essay_versions(*)")
    .eq("student_id", studentId).order("created_at", { ascending: false });

  return (
    <div>
      <Link href="/students" style={{ display:"inline-flex", alignItems:"center", gap:6, color:"var(--text-secondary)", fontSize:14, fontWeight:500, textDecoration:"none", marginBottom:24 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>返回学生列表
      </Link>

      <h1 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>
        {student?.name || student?.email?.split("@")[0]} 的作文
      </h1>
      <p style={{ color:"var(--text-secondary)", fontSize:13, marginBottom:28 }}>
        {(essays || []).length} 篇作文
      </p>

      {(essays || []).length === 0 ? (
        <div style={{...card, textAlign:"center", padding:"60px"}}>
          <p style={{ fontSize:36, marginBottom:12 }}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></p>
          <p style={{ color:"var(--text-tertiary)", fontSize:14 }}>还没有作文</p>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {essays!.map((e: any) => {
            const corr = e.corrections?.[0];
            const versions = e.versions || [];
            return (
              <Link key={e.id} href={`/essays/${e.id}`} style={{...card, display:"flex", alignItems:"center", gap:16, padding:"18px 22px", marginBottom:0, textDecoration:"none", color:"var(--text)" }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:15, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {e.title || e.topics?.title_zh || "无标题"}
                  </div>
                  <div style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:2 }}>
                    {new Date(e.created_at).toLocaleDateString("zh-CN")} · <StatusBadge status={e.status} />
                    {versions.length > 0 && <span style={{ marginLeft:6 }}>· {versions.length} 个版本</span>}
                  </div>
                </div>
                {corr?.estimated_score ? (
                  <ScoreBadge score={corr.estimated_score} />
                ) : (
                  <span style={{ fontSize:12, color:"var(--text-tertiary)" }}>--</span>
                )}
                <span style={{ color:"var(--text-tertiary)" }}>→</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const m: Record<string,string> = { submitted:"var(--amber)", correcting:"var(--blue)", reviewing:"#9333ea", published:"var(--green)" };
  const t: Record<string,string> = { submitted:"待批改", correcting:"批改中", reviewing:"审核中", published:"已发布" };
  return <span style={{ color:m[status]||"#71717a", fontWeight:600, fontSize:11 }}>{t[status]||status}</span>;
}

function ScoreBadge({ score }: { score: number }) {
  const color = score < 5 ? "var(--red)" : score < 6 ? "var(--amber)" : "var(--green)";
  return (
    <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:36, height:36, borderRadius:"50%", border:`2px solid ${color}`, fontSize:14, fontWeight:700, color, flexShrink:0 }}>
      {score}
    </span>
  );
}

function AuthWall() {
  return <div style={{...card, textAlign:"center",padding:"80px"}}>
    <p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p>
  </div>;
}

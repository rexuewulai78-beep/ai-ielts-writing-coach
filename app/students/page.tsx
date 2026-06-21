import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function StudentsPage() {
  const user = await getUser();
  if (!user) return <AuthWall />;

  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  if (profile?.role !== "teacher") return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>仅老师可访问</p></div>;

  // Get all students with stats
  const { data: students } = await supabase.from("profiles").select("*").eq("role", "student").order("created_at", { ascending: false });

  // Get stats per student
  const stats: Record<string, any> = {};
  if (students) {
    for (const s of students) {
      const [{ count: essayCount }, { count: exprCount }, { count: grammarCount }, { count: argCount }, { data: latest }] = await Promise.all([
        supabase.from("essays").select("*", { count: "exact", head: true }).eq("student_id", s.id),
        supabase.from("expressions").select("*", { count: "exact", head: true }).eq("student_id", s.id),
        supabase.from("grammar_errors").select("*", { count: "exact", head: true }).eq("student_id", s.id),
        supabase.from("arguments").select("*", { count: "exact", head: true }).eq("student_id", s.id),
        supabase.from("corrections").select("estimated_score").eq("essays.student_id", s.id).order("created_at", { ascending: false }).limit(1).single(),
      ]);
      stats[s.id] = { essayCount: essayCount ?? 0, exprCount: exprCount ?? 0, grammarCount: grammarCount ?? 0, argCount: argCount ?? 0, latestScore: latest?.estimated_score };
    }
  }

  return (
    <div>
      <h1 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>学生管理</h1>
      <p style={{ color:"var(--text-secondary)", fontSize:13, marginBottom:28 }}>查看所有学生的作文和积累</p>

      {(students || []).length === 0 ? (
        <div style={{...card, textAlign:"center", padding:"60px"}}>
          <p style={{ fontSize:36, marginBottom:12 }}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></p>
          <p style={{ color:"var(--text-tertiary)", fontSize:14 }}>还没有学生注册</p>
        </div>
      ) : (
        <div style={{ display:"grid", gap:16, gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))" }}>
          {students!.map((s: any) => {
            const st = stats[s.id] || {};
            return (
              <div key={s.id} style={{...card, marginBottom:0 }}>
                <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20 }}>
                  <div style={{ width:48, height:48, borderRadius:"50%", background:"var(--blue-light)", color:"var(--blue)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:700, flexShrink:0 }}>
                    {(s.name || s.email)[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize:16, fontWeight:600 }}>{s.name || s.email.split("@")[0]}</div>
                    <div style={{ fontSize:12, color:"var(--text-tertiary)" }}>{s.email}</div>
                  </div>
                  {st.latestScore && (
                    <div style={{ marginLeft:"auto", width:44, height:44, borderRadius:"50%", border:"2px solid var(--blue)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:700, color:"var(--blue)", flexShrink:0 }}>
                      {st.latestScore}
                    </div>
                  )}
                </div>

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:8, marginBottom:16 }}>
                  <StatBox label="作文" value={st.essayCount} color="var(--green)" bg="var(--green-light)" />
                  <StatBox label="表达" value={st.exprCount} color="var(--blue)" bg="var(--blue-light)" />
                  <StatBox label="语法" value={st.grammarCount} color="var(--red)" bg="var(--red-light)" />
                  <StatBox label="论点" value={st.argCount} color="var(--amber)" bg="var(--amber-light)" />
                </div>

                <div style={{ display:"flex", gap:10, borderTop:"1px solid var(--border)", paddingTop:14 }}>
                  <Link href={`/students/${s.id}/essays`} style={{ flex:1, textAlign:"center", fontSize:12, fontWeight:600, color:"var(--blue)", textDecoration:"none", padding:"6px 0", borderRadius:"var(--radius-sm)", background:"var(--blue-light)" }}>作文</Link>
                  <Link href={`/students/${s.id}/progress`} style={{ flex:1, textAlign:"center", fontSize:12, fontWeight:600, color:"var(--green)", textDecoration:"none", padding:"6px 0", borderRadius:"var(--radius-sm)", background:"var(--green-light)" }}>积累</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, color, bg }: { label:string; value:number; color:string; bg:string }) {
  return (
    <div style={{ textAlign:"center", padding:"8px 4px", borderRadius:"var(--radius-sm)", background:bg }}>
      <div style={{ fontSize:18, fontWeight:700, color }}>{value}</div>
      <div style={{ fontSize:10, color:"var(--text-tertiary)", marginTop:1 }}>{label}</div>
    </div>
  );
}

function AuthWall() {
  return <div style={{...card, textAlign:"center",padding:"80px"}}>
    <p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p>
  </div>;
}

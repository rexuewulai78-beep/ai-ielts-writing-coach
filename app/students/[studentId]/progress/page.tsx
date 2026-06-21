import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function StudentProgressPage({ params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params;
  const user = await getUser();
  if (!user) return <AuthWall />;

  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  const isTeacher = profile?.role === "teacher";
  if (!isTeacher && user.id !== studentId) return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>无权访问</p></div>;

  const { data: student } = await supabase.from("profiles").select("name, email").eq("id", studentId).single();

  const [{ data: expressions }, { data: grammarErrors }, { data: argumentList }] = await Promise.all([
    supabase.from("expressions").select("*").eq("student_id", studentId).order("created_at", { ascending: false }),
    supabase.from("grammar_errors").select("*").eq("student_id", studentId).order("created_at", { ascending: false }),
    supabase.from("arguments").select("*").eq("student_id", studentId).order("created_at", { ascending: false }),
  ]);

  return (
    <div>
      <Link href="/students" style={{ display:"inline-flex", alignItems:"center", gap:6, color:"var(--text-secondary)", fontSize:14, fontWeight:500, textDecoration:"none", marginBottom:24 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>返回学生列表
      </Link>

      <h1 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>
        {student?.name || student?.email?.split("@")[0]} 的积累
      </h1>
      <p style={{ color:"var(--text-secondary)", fontSize:13, marginBottom:28 }}>
        地道表达 · 语法错误 · 写作思路
      </p>

      {/* Summary */}
      <div style={{ display:"grid", gap:14, gridTemplateColumns:"repeat(3, 1fr)", marginBottom:28 }}>
        <CountCard icon="star" label="地道表达" count={(expressions || []).length} color="var(--blue)" bg="var(--blue-light)" />
        <CountCard icon="type" label="语法错误" count={(grammarErrors || []).length} color="var(--red)" bg="var(--red-light)" />
        <CountCard icon="puzzle" label="写作思路" count={(argumentList || []).length} color="var(--amber)" bg="var(--amber-light)" />
      </div>

      {/* Tabs using tab query param — simplified: show all sections */}
      {/* Expressions */}
      <div style={{...card, marginBottom:20}}>
        <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>地道表达</h2>
        {(expressions || []).length === 0 ? (
          <p style={{ color:"var(--text-tertiary)", fontSize:13, textAlign:"center", padding:20 }}>暂无记录</p>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {expressions!.map((e: any) => (
              <div key={e.id} style={{ border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"20px 22px" }}>
                <div style={{ fontSize:15, fontWeight:700, marginBottom:14 }}>{e.title}</div>
                <div style={{ display:"flex", gap:14, marginBottom:12 }}>
                  <div style={{ flex:1, padding:"12px 14px", borderRadius:8, background:"var(--red-light)", border:"1px solid var(--red)" }}>
                    <div style={{ fontSize:10, fontWeight:700, color:"var(--red)", marginBottom:4, letterSpacing:"0.5px" }}>BEFORE</div>
                    <div style={{ fontSize:14, lineHeight:1.7, color:"var(--red)" }}>{e.wrong_text}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", color:"var(--text-tertiary)", fontSize:18, fontWeight:700, flexShrink:0 }}>→</div>
                  <div style={{ flex:1, padding:"12px 14px", borderRadius:8, background:"var(--green-light)", border:"1px solid var(--green)" }}>
                    <div style={{ fontSize:10, fontWeight:700, color:"var(--green)", marginBottom:4, letterSpacing:"0.5px" }}>AFTER</div>
                    <div style={{ fontSize:14, lineHeight:1.7, color:"var(--green)" }}>{e.right_text}</div>
                  </div>
                </div>
                {e.synonyms && <MetaRow label="近义" value={e.synonyms} color="var(--green)" />}
                {e.example && <MetaRow label="例句" value={e.example} />}
                {e.context && <MetaRow label="场景" value={e.context} />}
                {e.topic_tag && <MetaRow label="话题" value={e.topic_tag} />}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grammar */}
      <div style={{...card, marginBottom:20}}>
        <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}> 语法错误</h2>
        {(grammarErrors || []).length === 0 ? (
          <p style={{ color:"var(--text-tertiary)", fontSize:13, textAlign:"center", padding:20 }}>暂无记录</p>
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:"1px solid var(--border)" }}>
                  <th style={{ padding:"8px 14px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>类别</th>
                  <th style={{ padding:"8px 14px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}>错误</th>
                  <th style={{ padding:"8px 14px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}>正确</th>
                  <th style={{ padding:"8px 14px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}></th>
                  <th style={{ padding:"8px 14px", textAlign:"center", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}>次数</th>
                </tr>
              </thead>
              <tbody>
                {grammarErrors!.map((g: any) => (
                  <tr key={g.id} style={{ borderBottom:"1px solid var(--border)" }}>
                    <td style={{ padding:"10px 14px" }}>
                      <span style={{ display:"inline-block", padding:"2px 8px", borderRadius:100, background: catColor(g.category).bg, color: catColor(g.category).c, fontSize:11, fontWeight:600 }}>{catLabel(g.category)}</span>
                    </td>
                    <td style={{ padding:"10px 14px", color:"var(--red)", fontWeight:500 }}>{g.wrong_text}</td>
                    <td style={{ padding:"10px 14px", color:"var(--green)", fontWeight:500 }}>{g.right_text}</td>
                    <td style={{ padding:"10px 14px", color:"var(--text-secondary)", fontSize:12 }}>{g.note}</td>
                    <td style={{ padding:"10px 14px", textAlign:"center" }}>
                      {g.repeat_count > 1 ? <span style={{ color:"var(--red)", fontWeight:700 }}>{g.repeat_count}×</span> : <span style={{ color:"var(--text-tertiary)" }}>1</span>}
                      {g.is_fixed && <span style={{ display:"block", fontSize:10, color:"var(--green)", marginTop:1 }}>已改正 </span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Arguments */}
      <div style={{...card}}>
        <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>写作思路</h2>
        {(argumentList || []).length === 0 ? (
          <p style={{ color:"var(--text-tertiary)", fontSize:13, textAlign:"center", padding:20 }}>暂无记录</p>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {argumentList!.map((a: any) => (
              <div key={a.id} style={{ border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"14px 18px", display:"flex", alignItems:"flex-start", gap:12 }}>
                <span style={{ display:"inline-block", padding:"2px 8px", borderRadius:100, fontSize:10, fontWeight:700,
                  background: a.stance === "for" ? "var(--green-light)" : a.stance === "against" ? "var(--red-light)" : "var(--amber-light)",
                  color: a.stance === "for" ? "var(--green)" : a.stance === "against" ? "var(--red)" : "var(--amber)", flexShrink:0 }}>
                  {a.stance === "for" ? "支持" : a.stance === "against" ? "反对" : "立场"}
                </span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:600 }}>{a.point_zh}</div>
                  {a.point_en && <div style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:2 }}>{a.point_en}</div>}
                  <div style={{ fontSize:11, color:"var(--text-tertiary)", marginTop:4 }}>{a.topic}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function IconSVG({ name }: { name: string }) {
  const s: React.CSSProperties = { width: 22, height: 22 };
  if (name === "star") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
  if (name === "puzzle") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
  if (name === "type") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>;
  if (name === "message") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
  return null;
}

function CountCard({ icon, label, count, color, bg }: { icon:string; label:string; count:number; color:string; bg:string }) {
  return (
    <div style={{...card, marginBottom:0, display:"flex", alignItems:"center", gap:14, padding:"22px 24px" }}>
      <IconSVG name={icon} />
      <div>
        <div style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.3px" }}>{count}</div>
        <div style={{ fontSize:12, color:"var(--text-tertiary)" }}>{label}</div>
      </div>
    </div>
  );
}

function MetaRow({ label, value, color }: { label:string; value:string; color?:string }) {
  return (
    <div style={{ display:"flex", gap:8, marginBottom:4, fontSize:13 }}>
      <span style={{ fontSize:11, fontWeight:600, color:"var(--text-tertiary)", minWidth:40, flexShrink:0, letterSpacing:"0.5px" }}>{label}</span>
      <span style={{ color: color || "var(--text-secondary)", lineHeight:1.6 }}>{value}</span>
    </div>
  );
}

function catLabel(c: string) { const m: Record<string,string> = { wrong_word:"用词错", wrong_form:"形式错", structure:"结构错", typo:"拼写错" }; return m[c] || c; }
function catColor(c: string) { const m: Record<string,{bg:string;c:string}> = { wrong_word:{bg:"var(--amber-light)",c:"var(--amber)"}, wrong_form:{bg:"var(--blue-light)",c:"var(--blue)"}, structure:{bg:"#f3e8ff",c:"#9333ea"}, typo:{bg:"var(--red-light)",c:"var(--red)"} }; return m[c] || {bg:"#f4f4f5",c:"#71717a"}; }

function AuthWall() {
  return <div style={{...card, textAlign:"center",padding:"80px"}}>
    <p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p>
  </div>;
}

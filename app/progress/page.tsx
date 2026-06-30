import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function ProgressPage() {
  const user = await getUser();
  if (!user) return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p></div>;

  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  const isTeacher = profile?.role === "teacher";

  // Get error entries
  let query = supabase.from("error_entries").select("*, essays:essay_id(title)").order("created_at", { ascending: false });
  if (!isTeacher) query = query.eq("student_id", user.id);
  const { data: errors } = await query;
  const { data: reviewItems } = await supabase
    .from("review_items")
    .select("id, prompt, expected_answer, mastery_score, due_at, item_type, review_attempts(id)")
    .eq("user_id", user.id)
    .order("due_at", { ascending: true })
    .limit(30);
  const currentTime = new Date().getTime();

  // Group by type
  const groups: Record<string, any[]> = {};
  (errors || []).forEach((e: any) => {
    const t = e.error_type || "other";
    if (!groups[t]) groups[t] = [];
    groups[t].push(e);
  });

  const typeLabels: Record<string, { label: string; icon: string; color: string }> = {
    grammar: { label: "语法错误", icon: "", color: "var(--red)" },
    expression: { label: "地道表达", icon: "star", color: "var(--blue)" },
    logic: { label: "逻辑问题", icon: "puzzle", color: "var(--amber)" },
    spelling: { label: "拼写错误", icon: "type", color: "var(--red)" },
    other: { label: "其他", icon: "message", color: "var(--text-secondary)" },
  };

  return (
    <div>
      <h1 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>
        {isTeacher ? "班级汇总" : "我的错题本"}
      </h1>
      <p style={{ color:"var(--text-secondary)", fontSize:13, marginBottom:28 }}>
        {isTeacher ? "所有学生的常见错误统计" : "语法错误 · 地道表达 · 写作思路"}
      </p>

      {/* Summary cards */}
      <div style={{ display:"grid", gap:14, gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))", marginBottom:28 }}>
        {Object.entries(typeLabels).map(([key, info]) => {
          const count = groups[key]?.length || 0;
          return (
            <div key={key} style={{...card, padding:"22px 24px", marginBottom:0, display:"flex", alignItems:"center", gap:14 }}>
              <span style={{ fontSize:24 }}><PIcon name={info.icon} /></span>
              <div>
                <div style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.3px" }}>{count}</div>
                <div style={{ fontSize:12, color:"var(--text-tertiary)" }}>{info.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {(reviewItems || []).length > 0 && (
        <div style={{...card, marginBottom:28}}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:16, marginBottom:16 }}>
            <h2 style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)", letterSpacing:"0.3px" }}>复习卡片</h2>
            <Link href="/review" className="btn btn-primary">今日复习</Link>
          </div>
          <div style={{ display:"grid", gap:12 }}>
            {reviewItems!.map((item: any) => {
              const due = item.due_at ? new Date(item.due_at) : null;
              const isDue = due ? due.getTime() <= currentTime : true;
              return (
                <div key={item.id} style={{ border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"16px 18px", background:isDue ? "var(--blue-light)" : "var(--card)" }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, marginBottom:8 }}>
                    <span className={`badge ${isDue ? "blue" : "green"}`}>{isDue ? "待复习" : "已安排"}</span>
                    <span style={{ fontSize:12, color:"var(--text-tertiary)" }}>
                      掌握度 {item.mastery_score || 0}/5 · 已答 {item.review_attempts?.length || 0} 次
                    </span>
                  </div>
                  <div style={{ fontSize:14, lineHeight:1.7, marginBottom:6 }}>{item.prompt}</div>
                  <div style={{ fontSize:12, color:"var(--text-secondary)" }}>
                    参考：<span style={{ color:"var(--green)", fontWeight:600 }}>{item.expected_answer}</span>
                    {due && ` · 下次 ${due.toLocaleDateString("zh-CN")}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Error list */}
      {(errors || []).length === 0 ? (
        <div style={{...card, textAlign:"center", padding:"60px 40px" }}>
          <p style={{ fontSize:36, marginBottom:12 }}></p>
          <p style={{ color:"var(--text-tertiary)", fontSize:14 }}>还没有错误记录，继续保持！</p>
        </div>
      ) : (
        <div style={{...card}}>
          <h2 style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)", marginBottom:16, letterSpacing:"0.3px" }}>全部记录</h2>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ borderBottom:"1px solid var(--border)" }}>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>类型</th>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>原文</th>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>应该这样</th>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}></th>
              </tr>
            </thead>
            <tbody>
              {errors!.map((e: any) => (
                <tr key={e.id} style={{ borderBottom:"1px solid var(--border)" }}>
                  <td style={{ padding:"10px 16px" }}>
                    <span style={{
                      display:"inline-block", padding:"2px 8px", borderRadius:100,
                      background: typeLabels[e.error_type]?.color + "1a" || "#f4f4f5",
                      color: typeLabels[e.error_type]?.color || "#71717a",
                      fontSize:11, fontWeight:600,
                    }}>{typeLabels[e.error_type]?.label || e.error_type}</span>
                  </td>
                  <td style={{ padding:"10px 16px", color:"var(--red)" }}>{e.original}</td>
                  <td style={{ padding:"10px 16px", color:"var(--green)" }}>{e.corrected}</td>
                  <td style={{ padding:"10px 16px", color:"var(--text-secondary)", fontSize:12 }}>{e.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PIcon({ name }: { name: string }) {
  const s = { width: 22, height: 22 };
  if (name === "star") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
  if (name === "puzzle") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
  if (name === "type") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>;
  if (name === "message") return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
  return null;
}

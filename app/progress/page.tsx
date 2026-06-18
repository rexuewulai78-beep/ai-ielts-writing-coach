import Link from "next/link";
import { getUser, createServerClient } from "@/lib/supabase/server";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function ProgressPage() {
  const user = await getUser();
  if (!user) return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p></div>;

  const supabase = await createServerClient();
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const isTeacher = profile?.role === "teacher";

  // Get error entries
  let query = supabase.from("error_entries").select("*, essays:essay_id(title)").order("created_at", { ascending: false });
  if (!isTeacher) query = query.eq("student_id", user.id);
  const { data: errors } = await query;

  // Group by type
  const groups: Record<string, any[]> = {};
  (errors || []).forEach((e: any) => {
    const t = e.error_type || "other";
    if (!groups[t]) groups[t] = [];
    groups[t].push(e);
  });

  const typeLabels: Record<string, { label: string; icon: string; color: string }> = {
    grammar: { label: "语法错误", icon: "📝", color: "var(--red)" },
    expression: { label: "地道表达", icon: "⭐", color: "var(--blue)" },
    logic: { label: "逻辑问题", icon: "🧩", color: "var(--amber)" },
    spelling: { label: "拼写错误", icon: "🔤", color: "var(--red)" },
    other: { label: "其他", icon: "💬", color: "var(--text-secondary)" },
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
              <span style={{ fontSize:24 }}>{info.icon}</span>
              <div>
                <div style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.3px" }}>{count}</div>
                <div style={{ fontSize:12, color:"var(--text-tertiary)" }}>{info.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error list */}
      {(errors || []).length === 0 ? (
        <div style={{...card, textAlign:"center", padding:"60px 40px" }}>
          <p style={{ fontSize:36, marginBottom:12 }}>🎉</p>
          <p style={{ color:"var(--text-tertiary)", fontSize:14 }}>还没有错误记录，继续保持！</p>
        </div>
      ) : (
        <div style={{...card}}>
          <h2 style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)", marginBottom:16, letterSpacing:"0.3px" }}>全部记录</h2>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ borderBottom:"1px solid var(--border)" }}>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>类型</th>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>❌ 原文</th>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>✅ 应该这样</th>
                <th style={{ padding:"8px 16px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, letterSpacing:"0.3px" }}>💡</th>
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

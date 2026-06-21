import Link from "next/link";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";
import { createTopic } from "@/app/actions/essays";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function TopicsPage() {
  const user = await getUser();
  if (!user) return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p></div>;

  const supabase = await createServerClient();
  const profile = await getProfile(user.id);
  if (profile?.role !== "teacher") return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>仅老师可访问</p></div>;

  const { data: topics } = await supabase.from("topics").select("*").order("created_at", { ascending: false });

  return (
    <div>
      <h1 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>题库管理</h1>
      <p style={{ color:"var(--text-secondary)", fontSize:13, marginBottom:28 }}>管理雅思写作题目，布置给学生练习</p>

      {/* Add form */}
      <form action={createTopic} style={{...card, marginBottom:24}}>
        <h3 style={{ fontSize:13, fontWeight:600, marginBottom:16 }}>添加新题目</h3>
        <div style={{ display:"grid", gap:14, gridTemplateColumns:"1fr 1fr" }}>
          <div>
            <label style={{ display:"block", marginBottom:4, fontSize:12, fontWeight:500, color:"var(--text-tertiary)" }}>中文题目</label>
            <input name="title_zh" type="text" required style={{ width:"100%", padding:"8px 12px", borderRadius:"var(--radius-sm)",
              border:"1px solid var(--border)", background:"var(--card)", color:"var(--text)", fontSize:13, outline:"none" }}
              placeholder="中小学生在线课程的优缺点" />
          </div>
          <div>
            <label style={{ display:"block", marginBottom:4, fontSize:12, fontWeight:500, color:"var(--text-tertiary)" }}>英文题目</label>
            <input name="title_en" type="text" style={{ width:"100%", padding:"8px 12px", borderRadius:"var(--radius-sm)",
              border:"1px solid var(--border)", background:"var(--card)", color:"var(--text)", fontSize:13, outline:"none" }}
              placeholder="Online Courses in Schools" />
          </div>
        </div>
        <button type="submit" style={{ marginTop:16, padding:"8px 18px", borderRadius:"var(--radius-sm)",
          background:"var(--blue)", color:"#fff", fontSize:12, fontWeight:600, border:"none", cursor:"pointer" }}>
          添加题目
        </button>
      </form>

      {/* List */}
      {(topics || []).length === 0 ? (
        <div style={{...card, textAlign:"center", padding:"60px 40px"}}>
          <p style={{ fontSize:36, marginBottom:12 }}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg></p>
          <p style={{ color:"var(--text-tertiary)", fontSize:14 }}>还没有题目</p>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {topics!.map((t: any) => (
            <div key={t.id} style={{...card, padding:"16px 22px", marginBottom:0 }}>
              <div style={{ fontSize:14, fontWeight:500 }}>{t.title_zh}</div>
              {t.title_en && <div style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:1 }}>{t.title_en}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

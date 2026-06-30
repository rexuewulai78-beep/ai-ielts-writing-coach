import Link from "next/link";
import { getUser, createServerClient } from "@/lib/supabase/server";
import { submitEssay } from "@/app/actions/essays";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function NewEssayPage() {
  const user = await getUser();
  if (!user) return <div style={{...card, textAlign:"center",padding:"80px"}}><p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p></div>;

  const supabase = await createServerClient();
  const { data: topics } = await supabase.from("topics").select("id, title_zh, title_en").order("created_at", { ascending: false });

  return (
    <div>
      <Link href="/essays" style={{ display:"inline-flex", alignItems:"center", gap:6,
        color:"var(--text-secondary)", fontSize:14, fontWeight:500, textDecoration:"none", marginBottom:24 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        返回
      </Link>

      <div style={{...card, maxWidth:720}}>
        <h1 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>提交作文</h1>
        <p style={{ color:"var(--text-secondary)", fontSize:13, marginBottom:28 }}>提交后进入作文详情页，运行 AI 批改并生成错题复习。</p>

        <form action={submitEssay} style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div>
            <label style={{ display:"block", marginBottom:4, fontSize:13, fontWeight:500, color:"var(--text-secondary)" }}>题目（可选）</label>
            <select name="topic_id" style={{ width:"100%", padding:"10px 14px", borderRadius:"var(--radius-sm)",
              border:"1px solid var(--border)", background:"var(--card)", color:"var(--text)", fontSize:14, outline:"none" }}>
              <option value="">自由写作</option>
              {(topics || []).map((t: any) => <option key={t.id} value={t.id}>{t.title_zh}{t.title_en ? ` (${t.title_en})` : ""}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display:"block", marginBottom:4, fontSize:13, fontWeight:500, color:"var(--text-secondary)" }}>作文标题</label>
            <input name="title" type="text" style={{ width:"100%", padding:"10px 14px", borderRadius:"var(--radius-sm)",
              border:"1px solid var(--border)", background:"var(--card)", color:"var(--text)", fontSize:14, outline:"none" }}
              placeholder="例如：在线教育的优缺点" />
          </div>
          <div>
            <label style={{ display:"block", marginBottom:4, fontSize:13, fontWeight:500, color:"var(--text-secondary)" }}>作文正文</label>
            <textarea name="content" rows={18} required style={{ width:"100%", padding:"12px 16px", borderRadius:"var(--radius-sm)",
              border:"1px solid var(--border)", background:"var(--card)", color:"var(--text)", fontSize:14, lineHeight:1.8,
              outline:"none", fontFamily:"inherit", resize:"vertical" }}
              placeholder="把你的雅思作文粘贴到这里…" />
          </div>
          <button type="submit" style={{ alignSelf:"flex-start", padding:"10px 22px", borderRadius:"var(--radius-sm)",
            background:"var(--blue)", color:"#fff", fontSize:13, fontWeight:600, border:"none", cursor:"pointer" }}>
            提交作文
          </button>
        </form>
      </div>
    </div>
  );
}

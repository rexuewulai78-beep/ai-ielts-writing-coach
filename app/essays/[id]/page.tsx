import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";
import { runCorrection } from "@/app/actions/corrections";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 36,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default async function EssayDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return <AuthWall />;

  const supabase = await createServerClient();
  const { data: essay } = await supabase
    .from("essays")
    .select("*, profiles:student_id(name, email), topics:topic_id(title_zh, title_en), corrections(*)")
    .eq("id", id).single();
  if (!essay) notFound();

  const profile = await getProfile(user.id);
  const isTeacher = profile?.role === "teacher";
  if (!isTeacher && essay.student_id !== user.id) return <div style={{...card, textAlign:"center", padding:"60px"}}><p style={{color:"var(--text-tertiary)"}}>无权访问</p></div>;

  const correction = essay.corrections?.[0];
  const runCorrectionForEssay = runCorrection.bind(null, essay.id);

  return (
    <div>
      <Link href="/essays" style={{ display:"inline-flex", alignItems:"center", gap:6,
        color:"var(--text-secondary)", fontSize:14, fontWeight:500, textDecoration:"none", marginBottom:24 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        返回列表
      </Link>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display:"inline-block", padding:"3px 12px", borderRadius:100,
          background:"var(--blue-light)", color:"var(--blue)", fontSize:12, fontWeight:600, marginBottom:12 }}>
          {essay.status === "submitted" && "待批改"}
          {essay.status === "correcting" && "批改中"}
          {essay.status === "reviewing" && "审核中"}
          {essay.status === "published" && "已发布"}
        </div>
        <h1 style={{ fontSize:24, fontWeight:700, letterSpacing:"-0.4px", marginBottom:4 }}>
          {essay.title || essay.topics?.title_zh || "作文"}
        </h1>
        <p style={{ color:"var(--text-tertiary)", fontSize:13 }}>
          {essay.profiles?.name || essay.profiles?.email} · {new Date(essay.created_at).toLocaleDateString("zh-CN")}
        </p>
      </div>

      {/* Original */}
      <div style={{...card, marginBottom:24}}>
        <h2 style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)", marginBottom:16, letterSpacing:"0.3px" }}>
          学生原文
        </h2>
        <pre style={{ whiteSpace:"pre-wrap", fontFamily:"inherit", fontSize:14, lineHeight:2,
          background:"var(--bg)", padding:"20px 24px", borderRadius:"var(--radius-sm)", border:"1px solid var(--border)" }}>
          {essay.content}
        </pre>
      </div>

      {/* Correction or Placeholder */}
      {correction ? (
        <div style={{...card}}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
            <h2 style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)", letterSpacing:"0.3px" }}>批改结果</h2>
            {correction.estimated_score && (
              <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center",
                width:56, height:56, borderRadius:"50%", background:"var(--bg)", border:"3px solid var(--blue)",
                fontSize:22, fontWeight:700, color:"var(--blue)" }}>
                {correction.estimated_score}
              </span>
            )}
          </div>

          {correction.status !== "published" && (
            <p style={{ marginBottom:20, padding:"10px 16px", borderRadius:"var(--radius-sm)",
              background:"var(--amber-light)", color:"var(--amber)", fontSize:12 }}>
              {isTeacher ? "批改尚未发布，仅老师可见" : "批改尚未发布"}
            </p>
          )}

          {correction.teacher_edited_result ? (
            <CorrectionView data={correction.teacher_edited_result} />
          ) : correction.ai_raw_result ? (
            <CorrectionView data={correction.ai_raw_result} />
          ) : null}
          <div style={{ marginTop: 24, display:"flex", gap:12, flexWrap:"wrap" }}>
            <Link href="/review" className="btn btn-primary">
              考我这些错误
            </Link>
            <Link href="/progress" className="btn" style={{ background:"var(--bg)", color:"var(--text-secondary)", border:"1px solid var(--border)" }}>
              查看错题本
            </Link>
          </div>
        </div>
      ) : (
        <div style={{...card, textAlign:"center", padding:"60px 40px"}}>
          <p style={{ color:"var(--text-tertiary)", fontSize:14, marginBottom:16 }}>尚未批改。运行 AI 后会自动生成批改结果和复习题。</p>
          <form action={runCorrectionForEssay} style={{ display:"inline-flex", gap:12, flexWrap:"wrap", justifyContent:"center" }}>
            <button type="submit" className="btn btn-primary">
              运行 AI 批改
            </button>
          </form>
          {isTeacher && (
            <Link href={`/corrections/${essay.id}`} className="btn" style={{
              display:"inline-flex", marginTop:16, background:"var(--bg)", color:"var(--text-secondary)", border:"1px solid var(--border)",
            }}>老师审核页</Link>
          )}
        </div>
      )}
    </div>
  );
}

function CorrectionView({ data }: { data: any }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:24 }}>
      {data.paragraphs?.map((p: any, i: number) => (
        <div key={i} style={{ border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", overflow:"hidden" }}>
          <div style={{ padding:"12px 18px", background:"var(--bg)", fontSize:12, fontWeight:600, color:"var(--text-secondary)", borderBottom:"1px solid var(--border)", letterSpacing:"0.3px" }}>{p.label}</div>
          <div style={{ padding:"16px 18px", fontSize:14, lineHeight:2, whiteSpace:"pre-wrap" }}>{p.original}</div>
          {p.errors?.length > 0 && (
            <div style={{ overflowX:"auto", borderTop:"1px solid var(--border)" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                <thead><tr style={{ background:"var(--bg)" }}>
                  <th style={{ padding:"8px 18px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11, width:30 }}>#</th>
                  <th style={{ padding:"8px 18px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}>你写的</th>
                  <th style={{ padding:"8px 18px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}>应该这样写</th>
                  <th style={{ padding:"8px 18px", textAlign:"left", fontWeight:600, color:"var(--text-secondary)", fontSize:11 }}></th>
                </tr></thead>
                <tbody>{p.errors.map((e: any, j: number) => (
                  <tr key={j} style={{ borderTop:"1px solid var(--border)" }}>
                    <td style={{ padding:"8px 18px", color:"var(--text-tertiary)", fontSize:11, textAlign:"center" }}>{j+1}</td>
                    <td style={{ padding:"8px 18px", color:"var(--red)", fontWeight:500 }}>{e.wrong}</td>
                    <td style={{ padding:"8px 18px", color:"var(--green)", fontWeight:500 }}>{e.right}</td>
                    <td style={{ padding:"8px 18px", color:"var(--text-secondary)" }}>{e.note}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      ))}
      {data.overall_comment && (
        <div style={{ padding:"20px 24px", borderRadius:"var(--radius-sm)", background:"var(--blue-light)", border:"1px solid #bfdbfe" }}>
          <div style={{ fontSize:12, fontWeight:600, color:"var(--blue)", marginBottom:8, letterSpacing:"0.3px" }}>批改总评</div>
          <p style={{ fontSize:14, lineHeight:1.8 }}>{data.overall_comment}</p>
        </div>
      )}
      {data.model_essay && (
        <div>
          <div style={{ fontSize:12, fontWeight:600, color:"var(--text-secondary)", marginBottom:8, letterSpacing:"0.3px" }}>8分范文</div>
          <pre style={{ whiteSpace:"pre-wrap", fontFamily:"inherit", fontSize:14, lineHeight:2, background:"var(--bg)", padding:"20px 24px", borderRadius:"var(--radius-sm)", border:"1px solid var(--border)" }}>{data.model_essay}</pre>
        </div>
      )}
      {data.improvements?.length > 0 && (
        <div style={{ display:"grid", gap:14, gridTemplateColumns:"1fr 1fr" }}>
          {data.improvements.map((imp: any, i: number) => (
            <div key={i} style={{ border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"20px 22px", position:"relative" }}>
              <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background: i===0?"var(--red)":"var(--amber)", borderRadius:"var(--radius-sm) var(--radius-sm) 0 0" }} />
              <div style={{ fontSize:13, fontWeight:700, marginBottom:8, marginTop:4 }}>{imp.area}</div>
              <p style={{ fontSize:13, color:"var(--text-secondary)", lineHeight:1.7, marginBottom:10 }}>{imp.description}</p>
              {imp.examples?.map((ex: any, k: number) => (
                <div key={k} style={{ background:"var(--bg)", borderRadius:8, padding:"10px 14px", fontSize:12, marginTop:6 }}>
                  <span style={{ color:"var(--red)", textDecoration:"line-through" }}>{ex.wrong}</span> → <span style={{ color:"var(--green)" }}>{ex.right}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AuthWall() {
  return <div style={{...card, textAlign:"center", padding:"80px"}}>
    <p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p>
  </div>;
}

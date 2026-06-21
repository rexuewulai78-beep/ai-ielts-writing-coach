import Link from "next/link";
import { getUser, getProfile } from "@/lib/supabase/server";
import { EditIcon, StarIcon, ListIcon, UsersIcon } from "@/components/Icons";

export default async function HomePage() {
  const user = await getUser();
  let profile: any = null;
  if (user) profile = await getProfile(user.id);

  const teacherCards = [
    { href: "/essays", icon: <EditIcon />, title: "所有作文", hint: "查看 & 批改学生作文", box: "blue" },
    { href: "/topics", icon: <ListIcon />, title: "题库管理", hint: "布置题目给学生", box: "blue" },
    { href: "/progress", icon: <StarIcon />, title: "班级汇总", hint: "学生常见错误统计", box: "green" },
    { href: "/students", icon: <UsersIcon />, title: "学生管理", hint: "查看学生列表", box: "amber" },
  ];
  const studentCards = [
    { href: "/essays", icon: <EditIcon />, title: "我的作文", hint: "提交 & 查看批改结果", box: "blue" },
    { href: "/progress", icon: <StarIcon />, title: "我的错题本", hint: "语法错误 · 地道表达 · 写作思路", box: "green" },
  ];
  const cards = profile?.role === "teacher" ? teacherCards : studentCards;

  if (!user) {
    return (
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"calc(100vh - 300px)", textAlign:"center" }}>
        <div className="section-card" style={{ maxWidth:440, margin:"0 auto", padding:"56px 40px" }}>
          <div className="icon-box blue" style={{ width:48, height:48, margin:"0 auto 20px" }}><EditIcon size={24} /></div>
          <h1 style={{ fontSize:28, fontWeight:700, letterSpacing:"-0.5px", marginBottom:8 }}>IELTS Writing Correction</h1>
          <p style={{ color:"var(--text-secondary)", fontSize:15, marginBottom:36 }}>雅思写作批改 — AI 批改 + 老师审核 + 错题本</p>
          <Link href="/login" className="landing-card">
            <span style={{ fontSize:17, fontWeight:600 }}>登录 / 注册</span>
            <span style={{ fontSize:12, color:"var(--text-tertiary)" }}>开始写作练习</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">IELTS Writing Correction</h1>
      <p className="page-subtitle">雅思写作批改 — AI 批改 + 老师审核 + 错题本</p>
      <div style={{ display:"grid", gap:16, gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))" }}>
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="dash-card">
            <div className={`icon-box ${c.box}`}>{c.icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:16, fontWeight:600, letterSpacing:"-0.2px" }}>{c.title}</div>
              <div style={{ fontSize:13, color:"var(--text-tertiary)", marginTop:1 }}>{c.hint}</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color:"var(--text-tertiary)", flexShrink:0 }}><polyline points="9 18 15 12 9 6"/></svg>
          </Link>
        ))}
      </div>
    </div>
  );
}

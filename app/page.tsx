import Link from "next/link";
import { getUser, getProfile, createServerClient } from "@/lib/supabase/server";
import { TutorChat } from "@/components/TutorChat";
import { BookIcon, ChartIcon, EditIcon, ListIcon, StarIcon, UsersIcon } from "@/components/Icons";

type StatCardProps = {
  label: string;
  value: string | number;
  hint: string;
  tone: "blue" | "green" | "amber";
};

export default async function HomePage() {
  const user = await getUser();
  let profile: any = null;
  if (user) profile = await getProfile(user.id);

  if (!user) {
    return (
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"calc(100vh - 300px)", textAlign:"center" }}>
        <div className="section-card" style={{ maxWidth:480, margin:"0 auto", padding:"56px 40px" }}>
          <div className="icon-box blue" style={{ width:48, height:48, margin:"0 auto 20px" }}><BookIcon size={24} /></div>
          <h1 style={{ fontSize:28, fontWeight:700, letterSpacing:"-0.5px", marginBottom:8 }}>AI IELTS 写作陪练</h1>
          <p style={{ color:"var(--text-secondary)", fontSize:15, marginBottom:36 }}>提交作文，沉淀错题，然后让 AI 每天考你。</p>
          <Link href="/login" className="landing-card">
            <span style={{ fontSize:17, fontWeight:600 }}>登录 / 注册</span>
            <span style={{ fontSize:12, color:"var(--text-tertiary)" }}>开始写作练习</span>
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createServerClient();
  const now = new Date().toISOString();
  const [
    { count: dueCount },
    { data: latestEssay },
    { count: essayCount },
    { count: reviewAttemptCount },
  ] = await Promise.all([
    supabase.from("review_items").select("id", { count: "exact", head: true }).eq("user_id", user.id).lte("due_at", now),
    supabase
      .from("essays")
      .select("title, created_at, corrections(estimated_score)")
      .eq("student_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single(),
    supabase.from("essays").select("id", { count: "exact", head: true }).eq("student_id", user.id),
    supabase
      .from("review_attempts")
      .select("created_at", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);

  const latestScore = latestEssay?.corrections?.[0]?.estimated_score;
  const isTeacher = profile?.role === "teacher";

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title">AI IELTS 写作陪练</h1>
        <p className="page-subtitle">我会记住你的作文、错题和复习记录，然后每天帮你巩固。</p>
      </div>

      <div style={{ display:"grid", gap:14, gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))", marginBottom:24 }}>
        <StatCard label="今日复习" value={dueCount || 0} hint="到期错题" tone="blue" />
        <StatCard label="最近分数" value={latestScore || "--"} hint={latestEssay?.title || "暂无作文"} tone="green" />
        <StatCard label="练习作文" value={essayCount || 0} hint="已提交篇数" tone="amber" />
        <StatCard label="复习记录" value={reviewAttemptCount || 0} hint="累计答题" tone="blue" />
      </div>

      <TutorChat />

      <div style={{ display:"grid", gap:14, gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", marginBottom:24 }}>
        <QuickCard href="/review" icon={<StarIcon />} title="今日复习" hint="复习到期错题" tone="green" />
        <QuickCard href="/review" icon={<ListIcon />} title="考我 5 题" hint="用错题生成小测" tone="blue" />
        <QuickCard href="/progress" icon={<ChartIcon />} title="分析最近问题" hint="查看错题和掌握度" tone="amber" />
        <QuickCard href="/essays/new" icon={<EditIcon />} title="提交作文" hint="写一篇 Task 2" tone="blue" />
      </div>

      {isTeacher && (
        <div className="section-card">
          <h2 style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)", marginBottom:14, letterSpacing:"0.3px" }}>教师入口</h2>
          <div style={{ display:"grid", gap:12, gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))" }}>
            <QuickCard href="/essays" icon={<EditIcon />} title="所有作文" hint="查看学生作文" tone="blue" />
            <QuickCard href="/topics" icon={<ListIcon />} title="题库管理" hint="布置题目" tone="blue" />
            <QuickCard href="/students" icon={<UsersIcon />} title="学生管理" hint="查看学生列表" tone="amber" />
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, hint, tone }: StatCardProps) {
  return (
    <div className="section-card" style={{ padding:"20px 22px", marginBottom:0 }}>
      <div className={`icon-box ${tone}`} style={{ width:34, height:34, marginBottom:12 }}><StarIcon size={17} /></div>
      <div style={{ fontSize:26, fontWeight:700, letterSpacing:"-0.4px" }}>{value}</div>
      <div style={{ fontSize:12, color:"var(--text-tertiary)" }}>{label} · {hint}</div>
    </div>
  );
}

function QuickCard({ href, icon, title, hint, tone }: { href: string; icon: React.ReactNode; title: string; hint: string; tone: "blue" | "green" | "amber" }) {
  return (
    <Link href={href} className="dash-card">
      <div className={`icon-box ${tone}`}>{icon}</div>
      <div style={{ minWidth:0 }}>
        <div style={{ fontSize:15, fontWeight:600 }}>{title}</div>
        <div style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:1 }}>{hint}</div>
      </div>
    </Link>
  );
}

import Link from "next/link";
import { getUser, createServerClient } from "@/lib/supabase/server";
import { ReviewQuiz } from "@/components/ReviewQuiz";
import { ChevronLeft, StarIcon } from "@/components/Icons";

const card = {
  background: "var(--card)",
  borderRadius: "var(--radius)",
  padding: 36,
  boxShadow: "var(--shadow)",
  border: "1px solid var(--border)",
};

export default async function ReviewPage() {
  const user = await getUser();
  if (!user) return <AuthWall />;

  const supabase = await createServerClient();
  const { data: items } = await supabase
    .from("review_items")
    .select("id, item_type, prompt, expected_answer, explanation, mastery_score")
    .eq("user_id", user.id)
    .lte("due_at", new Date().toISOString())
    .order("due_at", { ascending: true })
    .limit(5);

  return (
    <div>
      <Link href="/" className="back-link">
        <ChevronLeft />
        返回 AI 老师
      </Link>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <div className="icon-box green"><StarIcon /></div>
        <div>
          <h1 className="page-title" style={{ marginBottom: 2 }}>今日复习</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>一次 5 题，只考你真实作文里出现过的问题。</p>
        </div>
      </div>

      <ReviewQuiz items={items || []} />
    </div>
  );
}

function AuthWall() {
  return (
    <div style={{...card, textAlign:"center", padding:"80px"}}>
      <p style={{color:"var(--text-tertiary)",fontSize:14}}>请先 <Link href="/login" style={{color:"var(--blue)",textDecoration:"none"}}>登录</Link></p>
    </div>
  );
}

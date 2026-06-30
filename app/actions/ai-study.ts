"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { chatWithTutor, generateReviewItems, gradeReviewAnswer, type GeneratedReviewItem, type TutorContext } from "@/lib/ai";
import { createServerClient, getUser } from "@/lib/supabase/server";

const DAILY_LIMITS = {
  correction: 1,
  chat: 20,
  review_grading: 20,
  review_generation: 20,
} as const;

export type TutorChatState = {
  answer: string;
  error: string;
};

export type ReviewSubmitState = {
  results: Array<{ id: string; is_correct: boolean; feedback: string }>;
  error: string;
};

type UsageFeature = keyof typeof DAILY_LIMITS;

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

function startOfTodayIso() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

async function assertWithinDailyLimit(userId: string, feature: UsageFeature) {
  const supabase = await createServerClient();
  const { count } = await supabase
    .from("ai_usage_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("feature", feature)
    .eq("status", "success")
    .gte("created_at", startOfTodayIso());

  if ((count || 0) >= DAILY_LIMITS[feature]) {
    throw new Error("今天的免费 AI 次数已用完，明天再来复习。");
  }
}

export async function logAiUsage(params: {
  userId: string;
  feature: UsageFeature;
  status?: "success" | "error";
  errorMessage?: string;
  inputTokens?: number;
  outputTokens?: number;
}) {
  const admin = createAdminClient();
  await admin.from("ai_usage_logs").insert({
    user_id: params.userId,
    feature: params.feature,
    provider: "deepseek",
    model: "deepseek-chat",
    input_tokens: params.inputTokens || 0,
    output_tokens: params.outputTokens || 0,
    status: params.status || "success",
    error_message: params.errorMessage || null,
  });
}

export async function checkAiQuota(userId: string, feature: UsageFeature) {
  await assertWithinDailyLimit(userId, feature);
}

async function buildTutorContext(userId: string): Promise<TutorContext> {
  const supabase = await createServerClient();
  const [
    { data: essays },
    { data: errors },
    { data: reviewItems },
    { data: expressions },
    { data: grammarErrors },
    { data: argumentsList },
  ] = await Promise.all([
    supabase
      .from("essays")
      .select("title, content, created_at, corrections(estimated_score)")
      .eq("student_id", userId)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("error_entries")
      .select("original, corrected, note, error_type")
      .eq("student_id", userId)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("review_items")
      .select("prompt, expected_answer, mastery_score")
      .eq("user_id", userId)
      .lte("due_at", new Date().toISOString())
      .order("due_at", { ascending: true })
      .limit(10),
    supabase
      .from("expressions")
      .select("title, wrong_text, right_text, example")
      .eq("student_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("grammar_errors")
      .select("wrong_text, right_text, note, repeat_count")
      .eq("student_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("arguments")
      .select("topic, point_zh, point_en")
      .eq("student_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return {
    essays: (essays || []).map((e: any) => ({
      title: e.title || "未命名作文",
      content: e.content,
      score: e.corrections?.[0]?.estimated_score || null,
      created_at: e.created_at,
    })),
    errors: errors || [],
    reviewItems: reviewItems || [],
    expressions: expressions || [],
    grammarErrors: grammarErrors || [],
    arguments: argumentsList || [],
  };
}

export async function sendTutorMessage(_: TutorChatState, formData: FormData): Promise<TutorChatState> {
  const user = await getUser();
  if (!user) return { answer: "", error: "请先登录。" };

  const message = String(formData.get("message") || "").trim();
  const mode = String(formData.get("mode") || "chat");
  if (!message) return { answer: "", error: "请输入你想问 AI 老师的问题。" };

  try {
    await assertWithinDailyLimit(user.id, "chat");
    const supabase = await createServerClient();
    const context = await buildTutorContext(user.id);
    const answer = await chatWithTutor(message, context);

    const { data: conversation } = await supabase
      .from("ai_conversations")
      .insert({
        user_id: user.id,
        title: message.slice(0, 50),
        mode: mode === "analysis" ? "analysis" : "chat",
      })
      .select("id")
      .single();

    if (conversation?.id) {
      await supabase.from("ai_messages").insert([
        { conversation_id: conversation.id, user_id: user.id, role: "user", content: message, retrieved_context: [] },
        { conversation_id: conversation.id, user_id: user.id, role: "assistant", content: answer, retrieved_context: context as any },
      ]);
    }

    await logAiUsage({ userId: user.id, feature: "chat" });
    revalidatePath("/");
    return { answer, error: "" };
  } catch (err) {
    await logAiUsage({
      userId: user.id,
      feature: "chat",
      status: "error",
      errorMessage: err instanceof Error ? err.message : "Unknown error",
    });
    return { answer: "", error: err instanceof Error ? err.message : "AI 对话失败，请稍后再试。" };
  }
}

function fallbackReviewItems(
  errors: Array<{ id?: string; original: string; corrected: string; note?: string; error_type?: string }>,
): GeneratedReviewItem[] {
  return errors.slice(0, 8).map((e, index) => ({
    source_type: "error_entry",
    source_id: e.id || null,
    item_type: index % 3 === 0 ? "fill_blank" : index % 3 === 1 ? "correction" : "translation",
    prompt:
      index % 3 === 0
        ? `填空：把 "${e.original}" 改成更自然准确的 IELTS 表达。`
        : index % 3 === 1
          ? `改错：${e.original}`
          : `中译英/改写：请写出 "${e.original}" 的正确表达。`,
    expected_answer: e.corrected,
    explanation: e.note || "这是从你的作文错题中生成的复习项。",
    tags: [e.error_type || "error"],
  }));
}

export async function createReviewItemsFromErrors(params: {
  userId: string;
  errors: Array<{ id?: string; original: string; corrected: string; note?: string; error_type?: string }>;
}) {
  if (!params.errors.length) return [];

  await assertWithinDailyLimit(params.userId, "review_generation");
  let generated: GeneratedReviewItem[] = [];

  try {
    generated = await generateReviewItems(params.errors);
    await logAiUsage({ userId: params.userId, feature: "review_generation" });
  } catch (err) {
    generated = fallbackReviewItems(params.errors);
    await logAiUsage({
      userId: params.userId,
      feature: "review_generation",
      status: "error",
      errorMessage: err instanceof Error ? err.message : "Review generation fallback",
    });
  }

  const admin = createAdminClient();
  const rows = generated
    .filter((item) => item.prompt && item.expected_answer)
    .map((item) => ({
      user_id: params.userId,
      source_type: item.source_type || "error_entry",
      source_id: item.source_id || null,
      item_type: item.item_type || "correction",
      prompt: item.prompt,
      expected_answer: item.expected_answer,
      explanation: item.explanation || "",
      tags: item.tags || [],
      mastery_score: 0,
      due_at: new Date().toISOString(),
    }));

  if (!rows.length) return [];
  const { data } = await admin.from("review_items").insert(rows).select("*");
  return data || [];
}

function nextDueDate(isCorrect: boolean, masteryScore: number) {
  const next = new Date();
  if (!isCorrect) {
    next.setDate(next.getDate() + 1);
  } else if (masteryScore >= 4) {
    next.setDate(next.getDate() + 7);
  } else if (masteryScore >= 2) {
    next.setDate(next.getDate() + 3);
  } else {
    next.setDate(next.getDate() + 1);
  }
  return next.toISOString();
}

export async function submitReviewAnswers(_: ReviewSubmitState, formData: FormData): Promise<ReviewSubmitState> {
  const user = await getUser();
  if (!user) return { results: [], error: "请先登录。" };

  const ids = String(formData.get("item_ids") || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  if (!ids.length) return { results: [], error: "今天没有可提交的复习题。" };

  try {
    await assertWithinDailyLimit(user.id, "review_grading");
    const supabase = await createServerClient();
    const { data: items } = await supabase
      .from("review_items")
      .select("*")
      .eq("user_id", user.id)
      .in("id", ids);

    const results: Array<{ id: string; is_correct: boolean; feedback: string }> = [];
    for (const item of items || []) {
      const answer = String(formData.get(`answer_${item.id}`) || "").trim();
      if (!answer) continue;

      const grade = await gradeReviewAnswer(
        {
          id: item.id,
          prompt: item.prompt,
          expected_answer: item.expected_answer,
          explanation: item.explanation,
        },
        answer,
      );

      const mastery = Math.max(0, Math.min(5, (item.mastery_score || 0) + (grade.is_correct ? 1 : -1)));
      await supabase.from("review_attempts").insert({
        review_item_id: item.id,
        user_id: user.id,
        user_answer: answer,
        is_correct: grade.is_correct,
        ai_feedback: grade.feedback,
      });
      await supabase
        .from("review_items")
        .update({
          mastery_score: mastery,
          last_reviewed_at: new Date().toISOString(),
          due_at: nextDueDate(grade.is_correct, mastery),
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id)
        .eq("user_id", user.id);

      results.push({ id: item.id, is_correct: grade.is_correct, feedback: grade.feedback });
    }

    await logAiUsage({ userId: user.id, feature: "review_grading" });
    revalidatePath("/");
    revalidatePath("/review");
    revalidatePath("/progress");
    return { results, error: "" };
  } catch (err) {
    await logAiUsage({
      userId: user.id,
      feature: "review_grading",
      status: "error",
      errorMessage: err instanceof Error ? err.message : "Unknown error",
    });
    return { results: [], error: err instanceof Error ? err.message : "复习判题失败，请稍后再试。" };
  }
}

"use server";

import { getUser, createServerClient, getProfile } from "@/lib/supabase/server";
import { correctEssay } from "@/lib/ai";
import { revalidatePath } from "next/cache";
import { checkAiQuota, createReviewItemsFromErrors, logAiUsage } from "@/app/actions/ai-study";

export async function runCorrection(essayId: string) {
  const user = await getUser();
  if (!user) throw new Error("Not authenticated");
  const profile = await getProfile(user.id);

  const supabase = await createServerClient();

  // Get essay
  const { data: essay } = await supabase.from("essays").select("*, topics:topic_id(title_zh)").eq("id", essayId).single();
  if (!essay) throw new Error("Essay not found");
  const isTeacher = profile?.role === "teacher";
  if (!isTeacher && essay.student_id !== user.id) throw new Error("No permission to correct this essay");
  await checkAiQuota(user.id, "correction");

  // Update status
  await supabase.from("essays").update({ status: "correcting" }).eq("id", essayId);

  try {
    // Call AI
    const result = await correctEssay(essay.content, essay.topics?.title_zh);

    // Upsert correction
    await supabase.from("corrections").upsert({
      essay_id: essayId,
      ai_raw_result: result,
      estimated_score: result.estimated_score,
      status: isTeacher ? "reviewing" : "published",
    });

    // Update essay status
    await supabase.from("essays").update({ status: isTeacher ? "reviewing" : "published" }).eq("id", essayId);

    // Auto-extract error entries
    let insertedErrors: Array<{ id?: string; original: string; corrected: string; note?: string; error_type?: string }> = [];
    if (result.error_entries?.length) {
      const { data } = await supabase.from("error_entries").insert(
        result.error_entries.map((e: any) => ({
          student_id: essay.student_id,
          essay_id: essayId,
          error_type: e.type || "other",
          original: e.original,
          corrected: e.corrected,
          note: e.note || "",
          topic_tag: essay.topics?.title_zh || "",
        }))
      ).select("id, original, corrected, note, error_type");
      insertedErrors = data || [];
    }

    if (insertedErrors.length) {
      try {
        await createReviewItemsFromErrors({ userId: essay.student_id, errors: insertedErrors });
      } catch (reviewErr) {
        console.error("Review item generation failed:", reviewErr);
      }
    }
    await logAiUsage({ userId: user.id, feature: "correction" });
  } catch (err: any) {
    await supabase.from("essays").update({ status: "submitted" }).eq("id", essayId);
    await logAiUsage({
      userId: user.id,
      feature: "correction",
      status: "error",
      errorMessage: err.message,
    });
    throw new Error(`AI 批改失败: ${err.message}`);
  }

  revalidatePath(`/essays/${essayId}`);
  revalidatePath("/essays");
}

export async function publishCorrection(essayId: string, editedResult: any) {
  const user = await getUser();
  if (!user) throw new Error("Not authenticated");
  const profile = await getProfile(user.id);
  if (profile?.role !== "teacher") throw new Error("Only teachers can publish corrections");

  const supabase = await createServerClient();
  await supabase.from("corrections").update({
    teacher_edited_result: editedResult,
    status: "published",
  }).eq("essay_id", essayId);

  await supabase.from("essays").update({ status: "published" }).eq("id", essayId);

  revalidatePath(`/essays/${essayId}`);
  revalidatePath("/essays");
}

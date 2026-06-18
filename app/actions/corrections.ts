"use server";

import { getUser, createServerClient } from "@/lib/supabase/server";
import { correctEssay } from "@/lib/ai";
import { revalidatePath } from "next/cache";

export async function runCorrection(essayId: string) {
  const user = await getUser();
  if (!user) throw new Error("Not authenticated");

  const supabase = await createServerClient();

  // Get essay
  const { data: essay } = await supabase.from("essays").select("*, topics:topic_id(title_zh)").eq("id", essayId).single();
  if (!essay) throw new Error("Essay not found");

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
      status: "reviewing",
    });

    // Update essay status
    await supabase.from("essays").update({ status: "reviewing" }).eq("id", essayId);

    // Auto-extract error entries
    if (result.error_entries?.length) {
      await supabase.from("error_entries").insert(
        result.error_entries.map((e: any) => ({
          student_id: essay.student_id,
          essay_id: essayId,
          error_type: e.type || "other",
          original: e.original,
          corrected: e.corrected,
          note: e.note || "",
          topic_tag: essay.topics?.title_zh || "",
        }))
      );
    }
  } catch (err: any) {
    await supabase.from("essays").update({ status: "submitted" }).eq("id", essayId);
    throw new Error(`AI 批改失败: ${err.message}`);
  }

  revalidatePath(`/essays/${essayId}`);
  revalidatePath("/essays");
}

export async function publishCorrection(essayId: string, editedResult: any) {
  const user = await getUser();
  if (!user) throw new Error("Not authenticated");

  const supabase = await createServerClient();
  await supabase.from("corrections").update({
    teacher_edited_result: editedResult,
    status: "published",
  }).eq("essay_id", essayId);

  await supabase.from("essays").update({ status: "published" }).eq("id", essayId);

  revalidatePath(`/essays/${essayId}`);
  revalidatePath("/essays");
}

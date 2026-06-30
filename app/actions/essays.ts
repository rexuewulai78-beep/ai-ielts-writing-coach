"use server";

import { createServerClient, getProfile, getUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function submitEssay(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createServerClient();
  const { data } = await supabase.from("essays").insert({
    student_id: user.id,
    topic_id: (formData.get("topic_id") as string) || null,
    title: (formData.get("title") as string) || "Untitled",
    content: formData.get("content") as string,
    status: "submitted",
  }).select("id").single();

  revalidatePath("/essays");
  redirect(data?.id ? `/essays/${data.id}` : "/essays");
}

export async function createTopic(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");
  const profile = await getProfile(user.id);
  if (profile?.role !== "teacher") throw new Error("Only teachers can create topics");

  const supabase = await createServerClient();
  await supabase.from("topics").insert({
    title_zh: formData.get("title_zh") as string,
    title_en: (formData.get("title_en") as string) || null,
    created_by: user.id,
  });

  revalidatePath("/topics");
}

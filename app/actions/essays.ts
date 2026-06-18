"use server";

import { createServerClient, getUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function submitEssay(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createServerClient();
  await supabase.from("essays").insert({
    student_id: user.id,
    topic_id: (formData.get("topic_id") as string) || null,
    title: (formData.get("title") as string) || "Untitled",
    content: formData.get("content") as string,
    status: "submitted",
  });

  revalidatePath("/essays");
  redirect("/essays");
}

export async function createTopic(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createServerClient();
  await supabase.from("topics").insert({
    title_zh: formData.get("title_zh") as string,
    title_en: (formData.get("title_en") as string) || null,
    created_by: user.id,
  });

  revalidatePath("/topics");
}

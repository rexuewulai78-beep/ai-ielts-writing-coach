import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST() {
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // Get the test student
  const { data: students } = await admin.from("profiles").select("id").eq("role", "student");

  if (!students || students.length === 0) {
    return NextResponse.json({ error: "No students found. Register a student first." }, { status: 400 });
  }

  const sid = students[0].id;
  const results: string[] = [];

  // ─── Expressions ───
  const expressions = [
    { student_id: sid, topic_tag: "Education / Online Learning", title: "缺少自制力", wrong_text: "have luck of self-discipline", right_text: "lack self-discipline", synonyms: "struggle with self-control / have poor self-regulation", example: "Many young learners lack the self-discipline required for independent study at home.", context: "讨论在线教育缺点、远程办公挑战" },
    { student_id: sid, topic_tag: "Education / Online Learning", title: "低收入家庭的学生", wrong_text: "poor students who are not able to pay their tuition", right_text: "students from low-income families who cannot afford tuition", synonyms: "students from disadvantaged backgrounds / economically disadvantaged students", example: "Free online courses have made quality education accessible to students from low-income families.", context: "教育公平话题、奖学金讨论" },
    { student_id: sid, topic_tag: "Education / Online Learning", title: "导致孤独", wrong_text: "cause their lonely", right_text: "lead to loneliness / make them feel lonely", synonyms: "result in social isolation / contribute to feelings of loneliness", example: "Studying from home for extended periods can lead to loneliness among young students.", context: "讨论在线教育、远程办公的社交缺点" },
    { student_id: sid, topic_tag: "Education / Online Learning", title: "伤害视力", wrong_text: "it hurts their eyesight", right_text: "it harms their eyesight / negatively affects their vision", synonyms: "takes a toll on their eyesight / causes eye strain / damages their vision", example: "Spending long hours staring at screens may negatively affect children's eyesight.", context: "讨论屏幕时间、电子产品对健康的影响" },
    { student_id: sid, topic_tag: "Education / Online Learning", title: "面对面的互动", wrong_text: "communication in real life", right_text: "face-to-face interaction", synonyms: "in-person communication / direct social contact / real-world interaction", example: "Online learning reduces face-to-face interaction with peers.", context: "对比线上线下的社交体验" },
    { student_id: sid, topic_tag: "Education / Online Learning", title: "教育更普惠", wrong_text: "makes education more quality", right_text: "makes education more accessible / democratises education", synonyms: "levels the playing field in education / broadens access to education", example: "Free online courses help democratise education.", context: "讨论在线教育的普惠价值、教育公平" },
    { student_id: sid, topic_tag: "Education / Online Learning", title: "节省时间", wrong_text: "save some times", right_text: "save time", synonyms: "cut down on commuting time / free up time", example: "Students can save time by eliminating the daily commute to school.", context: "讨论在线教育的效率优势" },
  ];
  // Clear old data first
  await admin.from("expressions").delete().eq("student_id", sid);
  for (const e of expressions) {
    const { error } = await admin.from("expressions").insert(e);
    if (error) results.push(`Expr fail: ${error.message}`);
  }
  results.push(`Expressions: ${expressions.length} done`);

  // ─── Grammar Errors ───
  const grammar = [
    { student_id: sid, category: "typo", wrong_text: "l firmly believe", right_text: "I firmly believe", note: "I 不是 l！检查拼写", repeat_count: 3, is_fixed: false },
    { student_id: sid, category: "typo", wrong_text: "lt will influence", right_text: "It will affect", note: "It 不要写成 Lt", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "wrong_word", wrong_text: "have luck of self-discipline", right_text: "lack self-discipline", note: "luck 是运气，lack 才是缺少", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "wrong_word", wrong_text: "though lots of free online classes", right_text: "through lots of free online classes", note: "though=虽然, through=通过", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "wrong_form", wrong_text: "when students studying online classes", right_text: "when students take online classes", note: "when 后面接正常句子", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "wrong_form", wrong_text: "most of young students", right_text: "most young students", note: "most of 后面要加 the/their", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "structure", wrong_text: "study online classes and stay at home will reduce communication", right_text: "taking online classes and staying at home reduces face-to-face interaction", note: "动词做主语要用 -ing 形式", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "structure", wrong_text: "cause their lonely", right_text: "lead to loneliness / make them feel lonely", note: "cause 后接名词，lonely 是形容词", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "wrong_form", wrong_text: "would study more effective", right_text: "can study more effectively", note: "effective 是形容词，修饰动词用 effectively", repeat_count: 1, is_fixed: false },
    { student_id: sid, category: "wrong_word", wrong_text: "it hurts their eyesight", right_text: "it harms their eyesight", note: "hurt 是疼的感觉，harm 是伤害", repeat_count: 1, is_fixed: false },
  ];
  await admin.from("grammar_errors").delete().eq("student_id", sid);
  for (const g of grammar) {
    const { error } = await admin.from("grammar_errors").insert(g);
    if (error) results.push(`Grammar fail: ${error.message}`);
  }
  results.push(`Grammar: ${grammar.length} done`);

  // ─── Arguments ───
  const args = [
    { student_id: sid, topic: "Education / Online Learning", stance: "against", point_zh: "学生缺乏自制力，容易被游戏和社交媒体分心", point_en: "Young students lack self-discipline and are easily distracted by games and social media" },
    { student_id: sid, topic: "Education / Online Learning", stance: "against", point_zh: "减少面对面互动，影响社交技能发展", point_en: "Reduces face-to-face interaction, hindering social skill development" },
    { student_id: sid, topic: "Education / Online Learning", stance: "against", point_zh: "长时间看屏幕伤害视力", point_en: "Extended screen time harms eyesight" },
    { student_id: sid, topic: "Education / Online Learning", stance: "for", point_zh: "节省通勤时间，学习更高效", point_en: "Saves commuting time, allowing more efficient study" },
    { student_id: sid, topic: "Education / Online Learning", stance: "for", point_zh: "免费课程让低收入家庭学生也能获得优质教育", point_en: "Free courses make quality education accessible to low-income students" },
  ];
  await admin.from("arguments").delete().eq("student_id", sid);
  for (const a of args) {
    const { error } = await admin.from("arguments").insert(a);
    if (error) results.push(`Arg fail: ${error.message}`);
  }
  results.push(`Arguments: ${args.length} done`);

  // ─── Seed Essay 001 ───
  const essayContent = `Today, more and more primary and secondary students choose to study online classes. In my view, this trend brings more advantages than disadvantages for young students.

It is true that there are some drawbacks when students studying online classes. Firstly, young students have luck of self-discipline. Most of young students like playing games whenever they are study or take a break. So they get distracted easily by video games and social media like rednote, douyin and tk. lt will influence their study performance if parents really do not care about their learning progress. Secondly, study online classes and stay at home for a long time will reduce communication in real life. These young students could not make many friends in real life, which is bad for their social skills and cause their lonely. After that, young students watching screen for a long time, l firm believe that it hurts their eyesight.

Although it has some negatives, it still has some benefits for students. Firstly, students can save some times since they do not need to study at school. They would study more effective. Secondly, some poor students who are not able to pay their tuition can also learn some knowledge though lots of free online classes. This makes education more quality.

In conclusion, although there are some drawbacks like hurts students' eyesight, l still believe that it has more advantages than disadvantages for young people, like save some time and improve their education effective.`;

  // Check if essay already exists
  const { data: existing } = await admin.from("essays").select("id").eq("student_id", sid).eq("title", "中小学生在线课程的优缺点").single();

  let essayId: string;
  if (!existing) {
    const { data: essay } = await admin.from("essays").insert({
      student_id: sid,
      title: "中小学生在线课程的优缺点",
      content: essayContent,
      status: "published",
    }).select("id").single();
    essayId = essay!.id;
    results.push("Essay 001 created");
  } else {
    essayId = existing.id;
    results.push("Essay 001 already exists");
  }

  // Seed correction for essay 001
  const correctionData = {
    estimated_score: 5.0,
    paragraphs: [
      {
        label: "开头段",
        original: "Today, more and more primary and secondary students choose to study online classes. In my view, this trend brings more advantages than disadvantages for young students.",
        errors: [
          { wrong: "choose to study online classes", right: "choose to take online classes", note: "\"study online classes\" 不搭配，用 take/have/attend online classes" },
        ],
      },
      {
        label: "缺点段",
        original: "It is true that there are some drawbacks when students studying online classes. Firstly, young students have luck of self-discipline. Most of young students like playing games whenever they are study or take a break. So they get distracted easily by video games and social media like rednote, douyin and tk. lt will influence their study performance if parents really do not care about their learning progress. Secondly, study online classes and stay at home for a long time will reduce communication in real life. These young students could not make many friends in real life, which is bad for their social skills and cause their lonely. After that, young students watching screen for a long time, l firm believe that it hurts their eyesight.",
        errors: [
          { wrong: "when students studying online classes", right: "when students take online classes", note: "when 后面接正常句子, studying → take" },
          { wrong: "have luck of self-discipline", right: "lack self-discipline", note: "luck 是\"运气\"，lack 才是\"缺少\"" },
          { wrong: "Most of young students", right: "Most young students", note: "most of 后面要加 the/their" },
          { wrong: "whenever they are study or take a break", right: "whether they are studying or taking a break", note: "whenever = 每当；whether = 无论…还是" },
          { wrong: "rednote, douyin and tk", right: "Xiaohongshu, Douyin, and TikTok", note: "正式写作写全称" },
          { wrong: "lt will influence", right: "It will affect", note: "It 不要写成 Lt；affect 比 influence 更直接" },
          { wrong: "really do not care about", right: "do not pay attention to", note: "太口语，pay attention to 更正式" },
          { wrong: "study online classes and stay at home", right: "taking online classes and staying at home", note: "动词做主语要用 -ing 形式" },
          { wrong: "reduce communication in real life", right: "reduce face-to-face interaction", note: "communication in real life 可以但别扭" },
          { wrong: "could not make many friends", right: "may struggle to make friends", note: "could not 太绝对" },
          { wrong: "cause their lonely", right: "lead to loneliness / make them feel lonely", note: "cause 后接名词，lonely 是形容词" },
          { wrong: "After that", right: "In addition / Furthermore", note: "不是时间顺序，是递进关系" },
          { wrong: "young students watching screen", right: "young students spend long hours staring at screens", note: "缺谓语动词" },
          { wrong: "l firm believe", right: "I firmly believe", note: "I 不要写成 l；firm → firmly" },
          { wrong: "it hurts their eyesight", right: "it harms their eyesight", note: "hurt 是\"疼\"，harm 是\"伤害\"" },
        ],
      },
      {
        label: "优点段",
        original: "Although it has some negatives, it still has some benefits for students. Firstly, students can save some times since they do not need to study at school. They would study more effective. Secondly, some poor students who are not able to pay their tuition can also learn some knowledge though lots of free online classes. This makes education more quality.",
        errors: [
          { wrong: "it has some negatives", right: "there are some drawbacks", note: "negatives 太口语" },
          { wrong: "save some times", right: "save time", note: "time 不可数，不加 s" },
          { wrong: "would study more effective", right: "can study more effectively", note: "would 太弱；effective→effectively" },
          { wrong: "poor students who are not able to pay their tuition", right: "students from low-income families who cannot afford tuition", note: "\"poor students\" 有点冒犯" },
          { wrong: "though lots of free online classes", right: "through lots of free online classes", note: "though=虽然；through=通过" },
          { wrong: "This makes education more quality", right: "This makes education more accessible", note: "quality 是名词不能这样用" },
        ],
      },
      {
        label: "结尾段",
        original: "In conclusion, although there are some drawbacks like hurts students' eyesight, l still believe that it has more advantages than disadvantages for young people, like save some time and improve their education effective.",
        errors: [
          { wrong: "drawbacks like hurts students' eyesight", right: "drawbacks such as harm to students' eyesight", note: "like 后面接名词，hurts 是动词" },
          { wrong: "l still believe", right: "I still believe", note: "l → I" },
          { wrong: "save some time", right: "saving time", note: "like 后面用 -ing" },
          { wrong: "improve their education effective", right: "improving their learning effectiveness", note: "education effective 不是正确搭配" },
        ],
      },
    ],
    overall_comment: "估计分数: 5.0 - 5.5 分。这篇作文有清晰的观点（利大于弊），结构也基本完整——四段式，有开头、缺点段、优点段、结尾。缺点是拼写错误和用词错误非常多。一些是粗心的拼写问题（l→I、though→through、luck→lack），这类错误如果多检查一遍是可以避免的。更大的问题是很多表达是逐字翻译中文的结果（如 watching screen、cause their lonely、education more quality）。提升方向：写完一定要读一遍检查拼写和基本语法，然后学会把中文想法用英文已有的习惯搭配说出来。",
    model_essay: `The rapid expansion of online education has made virtual classrooms increasingly common in primary and secondary schools. While this mode of learning is not without its drawbacks, I believe that for young students, the benefits ultimately outweigh the disadvantages.

There are, admittedly, several concerns associated with online learning. To begin with, many young learners lack the self-discipline required for independent study at home. Without the structured environment of a physical classroom, they are easily distracted by video games and social media platforms such as Xiaohongshu, Douyin, and TikTok. Unless parents actively monitor their progress, their academic performance may suffer significantly. Furthermore, studying from home for extended periods reduces face-to-face interaction with peers, which can hinder the development of social skills and, in some cases, lead to feelings of loneliness. Another worry is the amount of time children spend staring at screens, which a growing body of research suggests may negatively affect their eyesight.

Despite these concerns, I would argue that online learning offers more substantial benefits. The most obvious advantage is the time saved by eliminating the daily commute to school, allowing students to study more efficiently. More importantly, free online courses have made quality education accessible to students from low-income families who might otherwise be unable to afford tuition fees. This increased accessibility helps level the playing field in education — a benefit that, in my view, far outweighs the negatives.

In conclusion, while issues such as potential damage to students' eyesight and reduced social contact should not be ignored, I firmly believe that online learning brings more advantages than disadvantages to young people. The time saved on commuting and, more crucially, the democratisation of access to education are benefits too significant to dismiss.`,
    improvements: [
      {
        area: "拼写和粗心错误",
        description: "l→I、though→through、luck→lack、lt→It — 这些不是你不会，是写的时候没检查。写完花两分钟读一遍，这类错误至少能抓出一半。",
        examples: [
          { wrong: "l firmly believe", right: "I firmly believe" },
          { wrong: "though → through", right: "through → 通过" },
        ],
      },
      {
        area: "逐字翻译中文",
        description: "大量表达是逐字翻译中文的结果。中英文不是字对字对应的，要学整个搭配。",
        examples: [
          { wrong: "watching screen", right: "staring at screens" },
          { wrong: "cause their lonely", right: "lead to loneliness" },
          { wrong: "education more quality", right: "education more accessible" },
        ],
      },
    ],
    error_entries: [
      { type: "expression", original: "have luck of self-discipline", corrected: "lack self-discipline", note: "luck 是运气，lack 才是缺少" },
      { type: "grammar", original: "when students studying online classes", corrected: "when students take online classes", note: "when 后接正常句子" },
      { type: "expression", original: "cause their lonely", corrected: "lead to loneliness", note: "cause 后接名词" },
      { type: "spelling", original: "l firmly believe", corrected: "I firmly believe", note: "I 不是 l" },
      { type: "expression", original: "it hurts their eyesight", corrected: "it harms their eyesight", note: "hurt→harm" },
      { type: "grammar", original: "Most of young students", corrected: "Most young students", note: "most of 后加 the" },
      { type: "spelling", original: "though lots of free online classes", corrected: "through lots of free online classes", note: "though≠through" },
    ],
  };

  // Upsert correction
  const { error: corrErr } = await admin.from("corrections").upsert({
    essay_id: essayId,
    ai_raw_result: correctionData,
    teacher_edited_result: correctionData,
    estimated_score: 5.0,
    status: "published",
  }, { onConflict: "essay_id" } as any);
  if (corrErr) results.push(`Correction fail: ${corrErr.message}`);
  else results.push("Correction 001 created");

  // Seed error entries
  for (const ee of correctionData.error_entries) {
    const { error: eeErr } = await admin.from("error_entries").insert({
      student_id: sid,
      essay_id: essayId,
      error_type: ee.type,
      original: ee.original,
      corrected: ee.corrected,
      note: ee.note,
    });
    if (eeErr) results.push(`ErrorEntry fail: ${eeErr.message}`);
  }
  results.push("Error entries seeded");

  return NextResponse.json({ results });
}

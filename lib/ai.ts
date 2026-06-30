import OpenAI from "openai";

const MODEL = "deepseek-chat";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY!,
  baseURL: "https://api.deepseek.com",
});

const CORRECTION_PROMPT = `你是一位资深雅思写作考官和批改老师。请批改下面这篇学生的雅思作文，按照以下结构输出一个 JSON 对象：

{
  "paragraphs": [
    {
      "label": "开头段",
      "original": "学生原文段落",
      "errors": [
        {"wrong": "学生写的", "right": "应该这样写", "note": "解释原因"}
      ]
    }
  ],
  "overall_comment": "一段中文总评，指出主要问题和提升方向",
  "estimated_score": 5.5,
  "model_essay": "基于学生观点写一篇8分范文，保持学生的立场",
  "improvements": [
    {"area": "语法", "description": "问题描述", "examples": [{"wrong": "错", "right": "对"}]}
  ],
  "error_entries": [
    {"type": "grammar|expression|logic|spelling|other", "original": "错", "corrected": "对", "note": "解释"}
  ]
}

要求：
- 逐段批改，每个错误都要有 wrong/right/note 三列
- 估计分数在 4.0-8.0 之间，保留一位小数
- 范文要保留学生原文的立场和结构，但语言提升到 8 分
- error_entries 要涵盖所有发现的错误，type 用 grammar/expression/logic/spelling/other
- 总评用中文写，约 100-150 字
- 必须是合法的 JSON，不要有 markdown 标记`;

export async function correctEssay(content: string, topic?: string) {
  const topicLine = topic ? `\n\n作文题目：${topic}` : "";

  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: CORRECTION_PROMPT },
      { role: "user", content: `请批改这篇学生作文：${topicLine}\n\n${content}` },
    ],
    temperature: 0.3,
    max_tokens: 4096,
  });

  const text = response.choices[0]?.message?.content || "";
  // Extract JSON from response (may have markdown code fences)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("AI 返回格式异常，未找到 JSON");

  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error("AI 返回的 JSON 解析失败");
  }
}

function parseJson<T>(text: string, errorMessage: string): T {
  const trimmed = text.trim();
  const start = trimmed.startsWith("[") ? trimmed.indexOf("[") : trimmed.indexOf("{");
  const end = trimmed.startsWith("[") ? trimmed.lastIndexOf("]") : trimmed.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error(errorMessage);

  try {
    return JSON.parse(trimmed.slice(start, end + 1)) as T;
  } catch {
    throw new Error(errorMessage);
  }
}

export type TutorContext = {
  essays: Array<{ title: string; content: string; score?: number | null; created_at?: string }>;
  errors: Array<{ original: string; corrected: string; note?: string; error_type?: string }>;
  reviewItems: Array<{ prompt: string; expected_answer: string; mastery_score?: number | null }>;
  expressions: Array<{ title: string; wrong_text: string; right_text: string; example?: string | null }>;
  grammarErrors: Array<{ wrong_text: string; right_text: string; note?: string | null; repeat_count?: number | null }>;
  arguments: Array<{ topic: string; point_zh: string; point_en?: string | null }>;
};

export async function chatWithTutor(message: string, context: TutorContext) {
  const hasContext =
    context.essays.length ||
    context.errors.length ||
    context.reviewItems.length ||
    context.expressions.length ||
    context.grammarErrors.length ||
    context.arguments.length;

  if (!hasContext) {
    return "我还没有看到你的作文、错题或积累记录。先提交一篇 IELTS Task 2 作文，我就能根据你的真实问题帮你复习。";
  }

  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content:
          "你是一个 AI IELTS 写作陪练。你必须优先根据用户自己的数据库内容回答，不要假装看过不存在的数据。回答要具体、短小、可执行，使用中文。",
      },
      {
        role: "user",
        content: `用户问题：${message}\n\n用户自己的学习数据：\n${JSON.stringify(context, null, 2)}`,
      },
    ],
    temperature: 0.2,
    max_tokens: 1200,
  });

  return response.choices[0]?.message?.content?.trim() || "我暂时没有生成出有效回答，请稍后再试。";
}

export type GeneratedReviewItem = {
  source_type: "error_entry" | "expression" | "grammar_error" | "argument" | "essay";
  source_id?: string | null;
  item_type: "correction" | "fill_blank" | "translation";
  prompt: string;
  expected_answer: string;
  explanation?: string | null;
  tags?: string[];
};

export async function generateReviewItems(
  errors: Array<{ id?: string; original: string; corrected: string; note?: string; error_type?: string }>,
) {
  if (!errors.length) return [];

  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content:
          "你是 IELTS 写作复习题生成器。根据错题生成最多 8 个可复习题目。必须输出合法 JSON 数组，不要 markdown。",
      },
      {
        role: "user",
        content: `请把这些错题生成复习题。字段必须是 source_type, source_id, item_type, prompt, expected_answer, explanation, tags。item_type 只能是 correction/fill_blank/translation。\n\n${JSON.stringify(errors)}`,
      },
    ],
    temperature: 0.2,
    max_tokens: 1800,
  });

  const text = response.choices[0]?.message?.content || "";
  return parseJson<GeneratedReviewItem[]>(text, "AI 复习题格式异常");
}

export type ReviewGrade = {
  item_id: string;
  is_correct: boolean;
  feedback: string;
};

export async function gradeReviewAnswer(item: {
  id: string;
  prompt: string;
  expected_answer: string;
  explanation?: string | null;
}, userAnswer: string) {
  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content:
          "你是 IELTS 写作复习题判题助手。判断用户答案是否表达正确。必须输出 JSON：{\"is_correct\": boolean, \"feedback\": \"中文简短解释\"}。",
      },
      {
        role: "user",
        content: JSON.stringify({ item, user_answer: userAnswer }),
      },
    ],
    temperature: 0,
    max_tokens: 500,
  });

  const text = response.choices[0]?.message?.content || "";
  const parsed = parseJson<{ is_correct: boolean; feedback: string }>(text, "AI 判题格式异常");
  return {
    item_id: item.id,
    is_correct: Boolean(parsed.is_correct),
    feedback: parsed.feedback || (parsed.is_correct ? "答对了。" : "还需要复习。"),
  };
}

import OpenAI from "openai";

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
    model: "deepseek-chat",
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

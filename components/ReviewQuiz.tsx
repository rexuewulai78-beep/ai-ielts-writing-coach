"use client";

import { useActionState } from "react";
import { submitReviewAnswers, type ReviewSubmitState } from "@/app/actions/ai-study";
import { CheckIcon, XIcon } from "@/components/Icons";

type ReviewItem = {
  id: string;
  item_type: string;
  prompt: string;
  expected_answer: string;
  explanation?: string | null;
  mastery_score?: number | null;
};

const initialState: ReviewSubmitState = { results: [], error: "" };

function labelForType(type: string) {
  if (type === "fill_blank") return "填空";
  if (type === "translation") return "中译英";
  return "改错";
}

export function ReviewQuiz({ items }: { items: ReviewItem[] }) {
  const [state, formAction, pending] = useActionState(submitReviewAnswers, initialState);
  const resultMap = new Map(state.results.map((result) => [result.id, result]));

  if (!items.length) {
    return (
      <div className="section-card empty-state">
        <p>今天没有到期复习项。</p>
        <p style={{ fontSize: 13, marginTop: 6 }}>提交一篇作文并运行 AI 批改后，我会自动生成错题复习。</p>
      </div>
    );
  }

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <input type="hidden" name="item_ids" value={items.map((item) => item.id).join(",")} />
      {items.map((item, index) => {
        const result = resultMap.get(item.id);
        return (
          <div key={item.id} className="section-card" style={{ marginBottom: 0, padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
              <span className="badge blue">{labelForType(item.item_type)} #{index + 1}</span>
              <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>掌握度 {item.mastery_score || 0}/5</span>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.8, marginBottom: 14 }}>{item.prompt}</p>
            <textarea
              name={`answer_${item.id}`}
              rows={3}
              className="input"
              style={{ resize: "vertical", lineHeight: 1.7 }}
              placeholder="写下你的答案..."
            />
            {result && (
              <div
                style={{
                  marginTop: 12,
                  padding: "12px 14px",
                  borderRadius: "var(--radius-sm)",
                  background: result.is_correct ? "var(--green-light)" : "var(--red-light)",
                  color: result.is_correct ? "var(--green)" : "var(--red)",
                  fontSize: 13,
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-start",
                }}
              >
                {result.is_correct ? <CheckIcon size={16} /> : <XIcon size={16} />}
                <span>{result.feedback}</span>
              </div>
            )}
            {result && (
              <div style={{ marginTop: 10, fontSize: 12, color: "var(--text-secondary)" }}>
                参考答案：<span style={{ color: "var(--green)", fontWeight: 600 }}>{item.expected_answer}</span>
              </div>
            )}
          </div>
        );
      })}

      {state.error && (
        <p style={{ padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "var(--red-light)", color: "var(--red)", fontSize: 13 }}>
          {state.error}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending} style={{ alignSelf: "flex-start" }}>
        {pending ? "判题中..." : "提交答案"}
      </button>
    </form>
  );
}

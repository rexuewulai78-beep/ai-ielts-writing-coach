"use client";

import { useActionState, useState } from "react";
import { sendTutorMessage, type TutorChatState } from "@/app/actions/ai-study";
import { MessageIcon } from "@/components/Icons";

const initialState: TutorChatState = { answer: "", error: "" };

const quickPrompts = [
  "今天我该复习什么？",
  "考我 5 道题",
  "分析我最近最常犯的问题",
];

export function TutorChat() {
  const [state, formAction, pending] = useActionState(sendTutorMessage, initialState);
  const [message, setMessage] = useState("");

  return (
    <div className="section-card" style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <div className="icon-box blue"><MessageIcon /></div>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.2px" }}>AI 写作陪练</h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>我会根据你的作文、错题和复习记录回答。</p>
        </div>
      </div>

      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <textarea
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={4}
          className="input"
          style={{ resize: "vertical", lineHeight: 1.7 }}
          placeholder="例如：我最近常犯什么错误？帮我复习 online education 的表达。"
        />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? "思考中..." : "发送"}
          </button>
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="btn"
              style={{ background: "var(--bg)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
              disabled={pending}
              onClick={() => setMessage(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
      </form>

      {state.error && (
        <p style={{ marginTop: 16, padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "var(--red-light)", color: "var(--red)", fontSize: 13 }}>
          {state.error}
        </p>
      )}
      {state.answer && (
        <div className="comment-block" style={{ marginTop: 18, whiteSpace: "pre-wrap" }}>
          {state.answer}
        </div>
      )}
    </div>
  );
}

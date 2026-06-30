"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/client";
import { runCorrection, publishCorrection } from "@/app/actions/corrections";

const card = {
  background: "var(--card)", borderRadius: "var(--radius)", padding: 32,
  boxShadow: "var(--shadow)", border: "1px solid var(--border)",
};

export default function CorrectionReviewPage() {
  const { essayId } = useParams<{ essayId: string }>();
  const router = useRouter();

  const [essay, setEssay] = useState<any>(null);
  const [correction, setCorrection] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<any>(null);
  const [canPublish, setCanPublish] = useState(false);

  useEffect(() => {
    const supabase = createBrowserClient();
    supabase.from("essays").select("*, profiles:student_id(name, email), topics:topic_id(title_zh), corrections(*)").eq("id", essayId).single().then(({ data }) => {
      const currentCorrection = data?.corrections?.[0];
      const currentResult = currentCorrection?.teacher_edited_result || currentCorrection?.ai_raw_result || null;
      setEssay(data);
      setCorrection(currentCorrection);
      setEditing(currentResult);
      setCanPublish(Boolean(currentResult));
    });
  }, [essayId]);

  const handleRunAI = async () => {
    setLoading(true); setError("");
    try { await runCorrection(essayId); location.reload(); }
    catch (e: any) { setError(e.message); setLoading(false); }
  };

  const handlePublish = async () => {
    if (!editing) return;
    setLoading(true);
    await publishCorrection(essayId, editing);
    router.push(`/essays/${essayId}`);
  };

  const handleValidEdit = useCallback((edited: any) => {
    setEditing(edited);
    setCanPublish(true);
  }, []);

  const handleInvalidEdit = useCallback(() => {
    setCanPublish(false);
  }, []);

  if (!essay) return <div style={{ padding: 40, color: "var(--text-tertiary)" }}>加载中…</div>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px", marginBottom: 4 }}>审核批改</h1>
      <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 24 }}>
        {essay.profiles?.name || essay.profiles?.email} · {essay.title || essay.topics?.title_zh || "作文"}
      </p>

      {error && (
        <div style={{ padding: "12px 16px", borderRadius: "var(--radius-sm)", background: "var(--red-light)", color: "var(--red)", fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Essay preview */}
      <div style={{...card, marginBottom: 20}}>
        <h2 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 12 }}>学生原文</h2>
        <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 13, lineHeight: 1.8,
          background: "var(--bg)", padding: "16px 20px", borderRadius: "var(--radius-sm)", maxHeight: 200, overflow: "auto" }}>
          {essay.content}
        </pre>
      </div>

      {!correction || correction.status === "draft" ? (
        <div style={{...card, textAlign: "center", padding: "40px" }}>
          <p style={{ marginBottom: 16, color: "var(--text-tertiary)", fontSize: 14 }}>
            {correction ? "AI 批改草稿已生成" : "尚未生成 AI 批改"}
          </p>
          <button onClick={handleRunAI} disabled={loading} style={{
            padding: "10px 24px", borderRadius: "var(--radius-sm)", background: "var(--blue)", color: "#fff",
            fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer", opacity: loading ? 0.5 : 1,
          }}>
            {loading ? "批改中…" : "运行 AI 批改"}
          </button>
        </div>
      ) : (
        <CorrectionEditor
          correction={correction}
          onSave={handleValidEdit}
          onInvalid={handleInvalidEdit}
          onPublish={handlePublish}
          loading={loading}
          canPublish={canPublish}
        />
      )}
    </div>
  );
}

function CorrectionEditor({ correction, onSave, onInvalid, onPublish, loading, canPublish }: {
  correction: any;
  onSave: (d: any) => void;
  onInvalid: () => void;
  onPublish: () => void;
  loading: boolean;
  canPublish: boolean;
}) {
  const data = correction.teacher_edited_result || correction.ai_raw_result;
  const [json, setJson] = useState(JSON.stringify(data, null, 2));
  const [preview, setPreview] = useState(data);
  const [parseError, setParseError] = useState("");

  const handleJsonChange = (value: string) => {
    setJson(value);
    try {
      const parsed = JSON.parse(value);
      setPreview(parsed);
      setParseError("");
      onSave(parsed);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "JSON 格式不正确");
      onInvalid();
    }
  };

  return (
    <div>
      {/* Score */}
      {data?.estimated_score && (
        <div style={{...card, marginBottom: 20, display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>估计分数</span>
          <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 64, height: 64, borderRadius: "50%", background: "var(--bg)",
            border: "3px solid var(--blue)", fontSize: 24, fontWeight: 700, color: "var(--blue)",
          }}>{data.estimated_score}</span>
        </div>
      )}

      {/* Editable JSON */}
      <div style={{...card, marginBottom: 20}}>
        <h2 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 12 }}>
          批改数据（可直接编辑 JSON）
        </h2>
        <textarea
          value={json}
          onChange={(e) => handleJsonChange(e.target.value)}
          rows={30}
          style={{
            width: "100%", padding: "16px", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)",
            fontSize: 12, fontFamily: "monospace", lineHeight: 1.5, outline: "none", resize: "vertical",
          }}
        />
        {parseError && (
          <p style={{ marginTop: 10, padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "var(--red-light)", color: "var(--red)", fontSize: 12 }}>
            JSON 格式有误：{parseError}
          </p>
        )}
      </div>

      {/* Preview */}
      <div style={{...card, marginBottom: 20}}>
        <h2 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 12 }}>批改预览</h2>
        {preview?.overall_comment && (
          <div style={{ padding: "16px 20px", borderRadius: "var(--radius-sm)", background: "var(--blue-light)", border: "1px solid #bfdbfe", marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--blue)", marginBottom: 6, letterSpacing: "0.3px" }}>总评</div>
            <p style={{ fontSize: 13, lineHeight: 1.8 }}>{preview.overall_comment}</p>
          </div>
        )}
        {preview?.paragraphs?.map((p: any, i: number) => (
          <div key={i} style={{ marginBottom: 16, border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
            <div style={{ padding: "10px 16px", background: "var(--bg)", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", borderBottom: "1px solid var(--border)" }}>
              {p.label}
            </div>
            <div style={{ padding: "12px 16px", fontSize: 13, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{p.original}</div>
            {p.errors?.length > 0 && (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, borderTop: "1px solid var(--border)" }}>
                <thead>
                  <tr style={{ background: "var(--bg)" }}>
                    <th style={{ padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "var(--text-secondary)", fontSize: 11 }}>你写的</th>
                    <th style={{ padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "var(--text-secondary)", fontSize: 11 }}>应该这样写</th>
                    <th style={{ padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "var(--text-secondary)", fontSize: 11 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {p.errors.map((e: any, j: number) => (
                    <tr key={j} style={{ borderTop: "1px solid var(--border)" }}>
                      <td style={{ padding: "8px 16px", color: "var(--red)" }}>{e.wrong}</td>
                      <td style={{ padding: "8px 16px", color: "var(--green)" }}>{e.right}</td>
                      <td style={{ padding: "8px 16px", color: "var(--text-secondary)" }}>{e.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
        {preview?.model_essay && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6, letterSpacing: "0.3px" }}>8分范文</div>
            <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 13, lineHeight: 1.8,
              background: "var(--bg)", padding: "16px 20px", borderRadius: "var(--radius-sm)" }}>{preview.model_essay}</pre>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={onPublish} disabled={loading || !canPublish} style={{
          padding: "10px 28px", borderRadius: "var(--radius-sm)", background: "var(--green)", color: "#fff",
          fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer", opacity: loading || !canPublish ? 0.5 : 1,
        }}>
          {loading ? "发布中…" : "发布批改"}
        </button>
      </div>
    </div>
  );
}

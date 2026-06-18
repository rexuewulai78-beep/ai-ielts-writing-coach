"use client";

import { useState } from "react";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const body: Record<string, string> = { email, password };
    if (isRegister) body.name = name;

    if (isRegister) {
      const r = await fetch("/api/auth/signup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error); setLoading(false); return; }
    }

    const r = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await r.json();
    if (!r.ok) { setError(d.error); setLoading(false); return; }

    window.location.href = "/";
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "calc(100vh - 200px)" }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.4px", marginBottom: 4 }}>
          IELTS Writing
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 32 }}>
          {isRegister ? "创建账号开始练习" : "登录查看作文批改"}
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {isRegister && (
            <div>
              <label style={{ display: "block", marginBottom: 4, fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>姓名</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                style={inputStyle} placeholder="你的名字" required />
            </div>
          )}
          <div>
            <label style={{ display: "block", marginBottom: 4, fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>邮箱</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              style={inputStyle} placeholder="you@example.com" required />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: 4, fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>密码</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              style={inputStyle} placeholder="••••••" required minLength={6} />
          </div>

          {error && (
            <p style={{ padding: "10px 16px", borderRadius: "var(--radius-sm)", background: "var(--red-light)", color: "var(--red)", fontSize: 13 }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            style={{
              padding: "10px 0", borderRadius: "var(--radius-sm)", border: "none",
              background: "var(--blue)", color: "#fff", fontSize: 14, fontWeight: 600,
              cursor: "pointer", opacity: loading ? 0.5 : 1,
            }}>
            {loading ? "请稍候…" : isRegister ? "注册" : "登录"}
          </button>
        </form>

        <button onClick={() => { setIsRegister(!isRegister); setError(""); }}
          style={{ marginTop: 16, width: "100%", textAlign: "center", fontSize: 13,
            color: "var(--text-tertiary)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
          {isRegister ? "已有账号？登录" : "没有账号？注册"}
        </button>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px", borderRadius: "var(--radius-sm)",
  border: "1px solid var(--border)", background: "var(--card)", color: "var(--text)",
  fontSize: 14, outline: "none", boxSizing: "border-box",
};

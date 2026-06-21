"use client";
import { useState } from "react";
import { EditIcon } from "@/components/Icons";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    if (isRegister) {
      const r = await fetch("/api/auth/signup", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email,password,name}) });
      const d = await r.json();
      if (!r.ok) { setError(d.error); setLoading(false); return; }
    }
    const r = await fetch("/api/auth/login", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email,password}) });
    const d = await r.json();
    if (!r.ok) { setError(d.error); setLoading(false); return; }
    window.location.href = "/";
  };

  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"calc(100vh - 200px)" }}>
      <div style={{ width:"100%", maxWidth:360 }}>
        <div className="icon-box blue" style={{ width:44, height:44, marginBottom:20 }}><EditIcon size={22} /></div>
        <h1 style={{ fontSize:24, fontWeight:700, letterSpacing:"-0.4px", marginBottom:4 }}>IELTS Writing</h1>
        <p style={{ color:"var(--text-secondary)", fontSize:14, marginBottom:32 }}>{isRegister ? "创建账号开始练习" : "登录查看作文批改"}</p>
        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {isRegister && (
            <div>
              <label style={labelS}>姓名</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="input" placeholder="你的名字" required />
            </div>
          )}
          <div><label style={labelS}>邮箱</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="you@example.com" required /></div>
          <div><label style={labelS}>密码</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input" placeholder="••••••" required minLength={6} /></div>
          {error && <p style={{ padding:"10px 16px", borderRadius:"var(--radius-sm)", background:"var(--red-light)", color:"var(--red)", fontSize:13 }}>{error}</p>}
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width:"100%", justifyContent:"center" }}>{loading ? "请稍候…" : isRegister ? "注册" : "登录"}</button>
        </form>
        <button onClick={() => { setIsRegister(!isRegister); setError(""); }} style={toggleS}>{isRegister ? "已有账号？登录" : "没有账号？注册"}</button>
      </div>
    </div>
  );
}
const labelS: React.CSSProperties = { display:"block", marginBottom:4, fontSize:13, fontWeight:500, color:"var(--text-secondary)" };
const toggleS: React.CSSProperties = { marginTop:16, width:"100%", textAlign:"center", fontSize:13, color:"var(--text-tertiary)", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit" };

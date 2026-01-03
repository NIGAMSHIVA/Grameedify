import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../api/http";

export default function ManagerLoginPage() {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function login() {
    setErr("");
    setLoading(true);
    try {
      const res = await apiPost<{ token: string }>("/api/auth/login", { pin });
      localStorage.setItem("manager_token", res.token);
      nav("/manager");
    } catch {
      setErr("❌ Wrong PIN");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="h1">🔐 Manager Login</div>
      <div className="muted">Enter PIN to view incoming orders</div>

      <div className="card" style={{ marginTop: 12 }}>
        <input
          className="input"
          placeholder="PIN"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
        />
        <div className="hr" />
        <button className="btn btnSolid" disabled={loading || pin.length === 0} onClick={login}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {err ? <div style={{ marginTop: 10, color: "#ef4444" }}>{err}</div> : null}
      </div>
    </div>
  );
}
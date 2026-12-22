import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { api } from "../api";
import { useAuth } from "../auth";
import { Alert, RiskBadge, Spinner, Stat } from "../components";
import { fmtDate } from "../utils";

function useLoad(path) {
  const [data, setData] = useState(null); const [err, setErr] = useState(""); const [n, setN] = useState(0);
  useEffect(() => { setData(null); api(path).then(setData).catch((e) => setErr(e.message)); }, [path, n]);
  return [data, err, () => setN(n + 1)];
}
const COLORS = { safe: "#22c55e", suspicious: "#f59e0b", phishing: "#ef4444" };
const Pie3 = ({ safe, suspicious, phishing }) => {
  const d = [{ name: "Safe", value: safe, k: "safe" }, { name: "Suspicious", value: suspicious, k: "suspicious" }, { name: "Phishing", value: phishing, k: "phishing" }];
  if (!safe && !suspicious && !phishing) return <p className="py-10 text-center text-sm text-slate-500">No data yet.</p>;
  return <ResponsiveContainer width="100%" height={240}><PieChart><Pie data={d} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{d.map((x) => <Cell key={x.k} fill={COLORS[x.k]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>;
};
const ScanRow = ({ s }) => (<Link to={`/history/${s.id}`} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 transition hover:bg-white/5">
  <div className="min-w-0"><div className="truncate font-mono text-sm text-slate-200">{s.type === "url" ? "🔗" : "✉️"} {s.masked_input}</div><div className="text-xs text-slate-500">{fmtDate(s.created_at)}</div></div>
  <div className="flex shrink-0 items-center gap-2"><span className="text-sm font-semibold text-white">{s.risk_score}</span><RiskBadge score={s.risk_score} /></div></Link>);

export function Dashboard() {
  const { user } = useAuth(); const [s, err] = useLoad("/stats");
  if (err) return <Alert>{err}</Alert>; if (!s) return <Spinner />;
  return (<div className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-white">Welcome, {user.name}</h1><p className="text-sm text-slate-400">Your security overview, from your real scan records.</p></div>
    <div className="flex gap-2"><Link className="btn" to="/scan/url">Scan URL</Link><Link className="btn-ghost" to="/scan/email">Scan email</Link></div></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Total scans" value={s.total} color="#fff" /><Stat label="Safe" value={s.safe} color={COLORS.safe} /><Stat label="Suspicious" value={s.suspicious} color={COLORS.suspicious} /><Stat label="Phishing" value={s.phishing} color={COLORS.phishing} /></div>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card"><h3 className="mb-2 font-semibold text-white">Risk distribution</h3><Pie3 {...s} /></div>
      <div className="card"><h3 className="mb-2 font-semibold text-white">Scans, last 7 days</h3><ResponsiveContainer width="100%" height={240}><BarChart data={s.per_day}><CartesianGrid stroke="rgba(255,255,255,.08)" /><XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#64748b" fontSize={12} /><YAxis allowDecimals={false} stroke="#64748b" fontSize={12} /><Tooltip /><Bar dataKey="scans" fill="#14b8a6" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
    <div className="card"><div className="mb-2 flex justify-between"><h3 className="font-semibold text-white">Recent activity</h3><Link className="text-sm text-teal-400" to="/history">View all</Link></div>
      {s.recent.length ? s.recent.map((x) => <ScanRow key={x.id} s={x} />) : <p className="py-4 text-sm text-slate-500">No scans yet. Run your first scan above.</p>}</div></div>);
}

export function History() {
  const [type, setType] = useState(""); const [cat, setCat] = useState("");
  const qs = new URLSearchParams({ ...(type && { type }), ...(cat && { category: cat }) }).toString();
  const [rows, err, reload] = useLoad("/history" + (qs ? "?" + qs : ""));
  const clear = async () => { if (window.confirm("Delete ALL your scan history permanently?")) { await api("/history", { method: "DELETE" }); reload(); } };
  return (<div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold text-white">Scan History</h1><button className="btn-danger" onClick={clear}>Delete all history</button></div>
    <div className="flex gap-3"><select className="input !w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option><option value="url">URL</option><option value="email">Email</option></select>
      <select className="input !w-auto" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All results</option><option>Safe</option><option>Suspicious</option><option>Phishing</option></select></div>
    <Alert>{err}</Alert>{!rows && !err && <Spinner />}
    {rows && <div className="card">{rows.length ? rows.map((x) => <ScanRow key={x.id} s={x} />) : <p className="py-4 text-sm text-slate-500">No scans found.</p>}</div>}</div>);
}

export function Profile() {
  const { user, setUser } = useAuth(); const [s] = useLoad("/stats"); const [name, setName] = useState(user.name); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const save = async (e) => { e.preventDefault(); setMsg(""); setErr(""); try { setUser(await api("/auth/me", { method: "PATCH", body: { name } })); setMsg("Profile updated."); } catch (x) { setErr(x.message); } };
  return (<div className="max-w-xl space-y-4"><h1 className="text-2xl font-bold text-white">Profile</h1>
    <form onSubmit={save} className="card space-y-3"><Alert>{err}</Alert><Alert kind="success">{msg}</Alert>
      <div><label className="label" htmlFor="pn">Name</label><input id="pn" className="input" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label className="label">Email</label><input className="input opacity-60" value={user.email} disabled /></div>
      <div className="text-sm text-slate-400">Role: {user.role} · Member since {fmtDate(user.created_at)} · Total scans: {s ? s.total : "…"}</div><button className="btn">Save changes</button></form></div>);
}

export function Settings() {
  const { logout } = useAuth(); const nav = useNavigate(); const [f, setF] = useState({ current_password: "", new_password: "" }); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const change = async (e) => { e.preventDefault(); setMsg(""); setErr(""); try { await api("/auth/me", { method: "PATCH", body: f }); setMsg("Password changed."); setF({ current_password: "", new_password: "" }); } catch (x) { setErr(x.message); } };
  const clear = async () => { if (window.confirm("Delete all scan history?")) { const r = await api("/history", { method: "DELETE" }); setMsg(`Deleted ${r.deleted} scans.`); } };
  const delAcc = async () => { if (window.confirm("Permanently delete your account and all data? This cannot be undone.")) { await api("/auth/me", { method: "DELETE" }); await logout(); nav("/"); } };
  return (<div className="max-w-xl space-y-4"><h1 className="text-2xl font-bold text-white">Settings</h1><Alert>{err}</Alert><Alert kind="success">{msg}</Alert>
    <form onSubmit={change} className="card space-y-3"><h3 className="font-semibold text-white">Change password</h3>
      <input type="password" className="input" required placeholder="Current password" autoComplete="current-password" value={f.current_password} onChange={(e) => setF({ ...f, current_password: e.target.value })} />
      <input type="password" className="input" required minLength={8} placeholder="New password (8+ chars, letters and numbers)" autoComplete="new-password" value={f.new_password} onChange={(e) => setF({ ...f, new_password: e.target.value })} /><button className="btn">Update password</button></form>
    <div className="card space-y-3"><h3 className="font-semibold text-white">Data &amp; privacy</h3><div className="flex flex-wrap gap-3"><button className="btn-danger" onClick={clear}>Delete scan history</button><button className="btn-danger" onClick={delAcc}>Delete my account</button></div></div></div>);
}

export function Feedback() {
  const [f, setF] = useState({ rating: 5, comment: "" }); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const send = async (e) => { e.preventDefault(); setMsg(""); setErr(""); try { await api("/feedback", { method: "POST", body: { rating: Number(f.rating), comment: f.comment } }); setMsg("Thank you! Your feedback was submitted."); setF({ rating: 5, comment: "" }); } catch (x) { setErr(x.message); } };
  return (<form onSubmit={send} className="card max-w-xl space-y-3"><h1 className="text-2xl font-bold text-white">Feedback</h1><Alert>{err}</Alert><Alert kind="success">{msg}</Alert>
    <select className="input !w-auto" value={f.rating} onChange={(e) => setF({ ...f, rating: e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select>
    <textarea className="input h-36" required maxLength={1000} placeholder="Tell us what works and what doesn't" value={f.comment} onChange={(e) => setF({ ...f, comment: e.target.value })} /><button className="btn">Submit feedback</button></form>);
}

export function Admin() {
  const [m, err] = useLoad("/admin/metrics"); const [users, , reloadUsers] = useLoad("/admin/users"); const [uerr, setUerr] = useState("");
  const del = async (u) => { if (window.confirm(`Delete ${u.email} and all their data?`)) { try { await api(`/admin/users/${u.id}`, { method: "DELETE" }); reloadUsers(); } catch (x) { setUerr(x.message); } } };
  if (err) return <Alert>{err}</Alert>; if (!m) return <Spinner />;
  const d = m.distribution;
  return (<div className="space-y-6"><h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Users" value={m.total_users} color="#fff" /><Stat label="Total scans" value={m.total_scans} color="#2dd4bf" /><Stat label="Feedback" value={m.feedback.count} color="#fff" /><Stat label="Avg rating" value={m.feedback.avg_rating ?? "–"} color="#f59e0b" /></div>
    <div className="grid gap-4 md:grid-cols-2"><div className="card"><h3 className="mb-2 font-semibold text-white">Scan categories</h3><Pie3 {...d} /></div>
      <div className="card space-y-2"><h3 className="font-semibold text-white">Feedback</h3><p className="text-sm text-slate-300">Marked correct: {m.feedback.marked_correct} · Marked incorrect: {m.feedback.marked_incorrect}</p>
        {m.feedback.recent.map((f, i) => <p key={i} className="text-sm text-slate-400">{"★".repeat(f.rating)} {f.comment}</p>)}</div></div>
    <div className="card space-y-3"><h3 className="font-semibold text-white">Models</h3>{m.models.map((x) => (<div key={x.version} className="rounded-xl bg-navy-900/60 p-3 text-sm"><div className="font-mono text-teal-300">{x.version}</div>
      <div className="text-slate-300">Accuracy {x.metrics.accuracy} · Precision {x.metrics.precision} · Recall {x.metrics.recall} · F1 {x.metrics.f1}</div>
      {x.synthetic && <div className="mt-1 text-amber-300">⚠ {x.metrics.warning}</div>}</div>))}</div>
    <div className="card"><h3 className="mb-2 font-semibold text-white">Recent system activity</h3>{m.recent_activity.map((s) => <div key={s.id} className="flex justify-between gap-3 border-b border-white/5 py-2 text-sm"><span className="truncate"><span className="text-slate-500">{s.user}</span> · <span className="font-mono">{s.masked_input}</span></span><RiskBadge score={s.risk_score} /></div>)}</div>
    <div className="card overflow-x-auto"><h3 className="mb-2 font-semibold text-white">User management</h3><Alert>{uerr}</Alert>
      <table className="w-full text-left text-sm"><thead className="text-slate-500"><tr><th className="py-2">Email</th><th>Role</th><th>Scans</th><th /></tr></thead><tbody>{(users || []).map((u) => <tr key={u.id} className="border-t border-white/5"><td className="py-2">{u.email}</td><td>{u.role}</td><td>{u.scans}</td><td className="text-right">{u.role !== "admin" && <button className="btn-danger" onClick={() => del(u)}>Delete</button>}</td></tr>)}</tbody></table></div></div>);
}

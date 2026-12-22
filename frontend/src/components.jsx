import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "./auth";
import { LEVEL_STYLE, riskLevel, fmtDate } from "./utils";

export const Spinner = ({ text = "Loading..." }) => (
  <div className="flex items-center gap-3 p-6 text-slate-400"><span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />{text}</div>
);
export const Alert = ({ kind = "error", children }) => !children ? null : (
  <div role="alert" className={`rounded-xl border px-4 py-3 text-sm ${kind === "error" ? "border-red-500/40 bg-red-500/10 text-red-200" : kind === "success" ? "border-green-500/40 bg-green-500/10 text-green-200" : "border-amber-500/40 bg-amber-500/10 text-amber-200"}`}>{children}</div>
);
export const RiskBadge = ({ score }) => { const s = LEVEL_STYLE[riskLevel(score)]; return <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>; };
export const Stat = ({ label, value, color }) => (
  <div className="card"><div className="text-sm text-slate-400">{label}</div><div className="mt-1 text-3xl font-bold" style={{ color }}>{value}</div></div>
);
export const Logo = () => (
  <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
    <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-400 to-blue-600">🛡</span>Phish<span className="text-teal-400">Guard</span>
  </Link>
);

export function PublicLayout() {
  const { user } = useAuth();
  return (<div className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Logo />
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <NavLink to="/about" className="hover:text-teal-400">About</NavLink><NavLink to="/privacy" className="hover:text-teal-400">Privacy</NavLink>
          {user ? <Link to="/dashboard" className="btn !py-1.5">Dashboard</Link> : <><Link to="/login" className="hover:text-teal-400">Log in</Link><Link to="/signup" className="btn !py-1.5">Get started</Link></>}
        </div>
      </nav></header>
    <main className="mx-auto max-w-6xl px-4 py-10"><Outlet /></main>
    <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">PhishGuard — university Information Security project. Predictions are automated and not guaranteed.</footer>
  </div>);
}

const NAV = [["/dashboard", "📊", "Dashboard"], ["/scan/url", "🔗", "URL Scanner"], ["/scan/email", "✉️", "Email Scanner"], ["/history", "🕘", "Scan History"],
  ["/feedback", "💬", "Feedback"], ["/profile", "👤", "Profile"], ["/settings", "⚙️", "Settings"]];
export function AppLayout() {
  const { user, loading, logout } = useAuth(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  const items = user.role === "admin" ? [...NAV, ["/admin", "🛡️", "Admin"]] : NAV;
  return (<div className="min-h-screen md:flex">
    <aside className={`${open ? "block" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 border-r border-white/10 bg-navy-900 p-4 md:static md:block`}>
      <div className="mb-6 hidden md:block"><Logo /></div>
      <nav className="mt-12 space-y-1 md:mt-0">{items.map(([to, ic, t]) => (
        <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive ? "bg-teal-500/15 text-teal-300" : "text-slate-300 hover:bg-white/5"}`}><span>{ic}</span>{t}</NavLink>))}</nav>
    </aside>
    <div className="flex-1">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-navy-950/80 px-4 py-3 backdrop-blur">
        <button className="btn-ghost md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
        <div className="hidden md:block text-sm text-slate-400">Signed in as <span className="text-slate-200">{user.name}</span>{user.role === "admin" && <span className="ml-2 rounded bg-teal-500/20 px-2 py-0.5 text-xs text-teal-300">admin</span>}</div>
        <button className="btn-ghost" onClick={async () => { await logout(); nav("/"); }}>Log out</button>
      </header>
      <main className="mx-auto max-w-5xl p-4 md:p-8"><Outlet /></main>
    </div></div>);
}
export const AdminOnly = ({ children }) => { const { user } = useAuth(); return user?.role === "admin" ? children : <Navigate to="/dashboard" replace />; };

export function Gauge({ score }) {
  const s = LEVEL_STYLE[riskLevel(score)], r = 54, c = 2 * Math.PI * r;
  return (<svg viewBox="0 0 140 140" className="h-36 w-36" role="img" aria-label={`Risk score ${score} out of 100`}>
    <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="12" />
    <circle cx="70" cy="70" r={r} fill="none" stroke={s.color} strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 70 70)" style={{ transition: "stroke-dashoffset .8s" }} />
    <text x="70" y="68" textAnchor="middle" fontSize="30" fontWeight="700" fill="#fff">{score}</text><text x="70" y="88" textAnchor="middle" fontSize="11" fill="#94a3b8">/ 100</text></svg>);
}
const List = ({ title, items, icon }) => items?.length ? (<div className="card"><h3 className="mb-2 font-semibold text-white">{title}</h3><ul className="space-y-1.5 text-sm text-slate-300">{items.map((t, i) => <li key={i} className="flex gap-2"><span>{icon}</span><span>{t}</span></li>)}</ul></div>) : null;
export function ResultView({ scan }) {
  const lvl = LEVEL_STYLE[riskLevel(scan.risk_score)];
  return (<div className="space-y-4">
    <div className="card flex flex-col items-center gap-6 sm:flex-row">
      <Gauge score={scan.risk_score} />
      <div className="min-w-0 flex-1"><RiskBadge score={scan.risk_score} />
        <div className="mt-2 text-xs uppercase tracking-wide text-slate-500">{scan.type === "url" ? "Submitted URL (masked)" : "Email preview (masked, links removed)"}</div>
        <div className="break-all font-mono text-sm text-slate-200">{scan.masked_input}</div>
        <p className="mt-3 text-sm text-slate-300">{scan.explanation}</p>
        <div className="mt-3 text-xs text-slate-500">Scanned {fmtDate(scan.created_at)} · Model {scan.model_version}</div></div></div>
    <List title="Detected warning signals" items={scan.signals.length ? scan.signals : ["No individual warning signals detected."]} icon={scan.signals.length ? "⚠️" : "✅"} />
    <List title="Recommended safety actions" items={scan.recommendations} icon="🛡️" />
    <List title="Unavailable metadata" items={scan.unavailable_metadata} icon="ℹ️" />
    <Alert kind="warning">{scan.disclaimer}</Alert></div>);
}

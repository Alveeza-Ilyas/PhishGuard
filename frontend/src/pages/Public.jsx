import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { Alert } from "../components";

export function Landing() {
  const F = [["🔗", "URL analysis", "Parses hostnames, subdomains, length, IP hosts and look-alike patterns. Links are never opened."], ["✉️", "Email analysis", "TF-IDF + Logistic Regression finds urgency, credential requests and impersonation."],
    ["🧠", "Explainable AI", "Every score comes with plain-language reasons and safety actions."], ["🔒", "Privacy first", "Query strings are redacted and full email bodies are never stored."]];
  return (<div className="space-y-16">
    <section className="py-10 text-center animate-fadeUp">
      <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-1 text-xs text-teal-300">AI-powered phishing defence</span>
      <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight text-white md:text-6xl">Spot phishing <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">before it spots you</span></h1>
      <p className="mx-auto mt-5 max-w-2xl text-slate-400">PhishGuard scans suspicious links and emails with trained machine learning models and explains exactly why something looks dangerous.</p>
      <div className="mt-8 flex justify-center gap-3"><Link to="/signup" className="btn">Start scanning free</Link><Link to="/about" className="btn-ghost">How it works</Link></div></section>
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{F.map(([i, t, d]) => <div key={t} className="card"><div className="text-2xl">{i}</div><h3 className="mt-2 font-semibold text-white">{t}</h3><p className="mt-1 text-sm text-slate-400">{d}</p></div>)}</section>
    <section className="card text-center"><h2 className="text-2xl font-bold text-white">Three levels, one clear score</h2><p className="mt-2 text-slate-400">0–34 Safe · 35–69 Suspicious · 70–100 Phishing. HTTPS is never treated as proof of legitimacy.</p></section>
  </div>);
}
export const About = () => (<div className="card max-w-3xl space-y-3 text-slate-300"><h1 className="text-3xl font-bold text-white">About PhishGuard</h1>
  <p>PhishGuard is an AI-Based Phishing URL &amp; Email Detection System built as a university Information Security project.</p>
  <h2 className="pt-2 text-xl font-semibold text-white">How it works</h2>
  <p><b>URLs:</b> 21 numeric features are extracted from the URL text and passed to a Random Forest. A documented policy combines the model probability (70%) with rule-based signals (30%) into a 0–100 score.</p>
  <p><b>Emails:</b> subject and body are cleaned, vectorised with TF-IDF and classified by Logistic Regression, then combined with keyword-signal rules (80% / 20%).</p>
  <h2 className="pt-2 text-xl font-semibold text-white">Limitations</h2>
  <p>The bundled models are trained on synthetic development data, so their metrics are not real-world performance. Predictions are estimates, never a 100% guarantee. Reputation, WHOIS and certificate checks are not performed.</p></div>);
export const Privacy = () => (<div className="card max-w-3xl space-y-3 text-slate-300"><h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
  {[["What we store", "Your name, email and a salted password hash; for each scan a redacted URL (query values removed) or a short link-free email preview, the score, signals and model version."],
    ["What we never store", "Full email bodies, passwords, OTPs, PINs or payment details. Never enter them into PhishGuard."],
    ["Link safety", "Submitted URLs are analysed as text only. They are never opened, crawled, downloaded or executed."],
    ["Your control", "You can delete individual scans, your whole history, or your account and all its data at any time from Settings."],
    ["Third parties", "No external reputation service is used by default and no data is shared."]].map(([h, p]) => <div key={h}><h2 className="font-semibold text-white">{h}</h2><p>{p}</p></div>)}</div>);

function AuthForm({ mode }) {
  const { login, signup } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); setErr(""); setBusy(true);
    try { await (mode === "login" ? login(f.email, f.password) : signup(f.name, f.email, f.password)); nav("/dashboard"); }
    catch (x) { setErr(x.message); } finally { setBusy(false); } };
  return (<form onSubmit={submit} className="card mx-auto max-w-md space-y-4"><h1 className="text-2xl font-bold text-white">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
    <Alert>{err}</Alert>
    {mode === "signup" && <div><label className="label" htmlFor="n">Name</label><input id="n" className="input" required maxLength={80} value={f.name} onChange={up("name")} /></div>}
    <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="input" required value={f.email} onChange={up("email")} autoComplete="email" /></div>
    <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="input" required minLength={mode === "signup" ? 8 : 1} value={f.password} onChange={up("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} />
      {mode === "signup" && <p className="mt-1 text-xs text-slate-500">At least 8 characters with letters and numbers.</p>}</div>
    <button className="btn w-full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}</button>
    <p className="text-center text-sm text-slate-400">{mode === "login" ? <>No account? <Link className="text-teal-400" to="/signup">Sign up</Link></> : <>Have an account? <Link className="text-teal-400" to="/login">Log in</Link></>}</p></form>);
}
export const Login = () => <AuthForm mode="login" />;
export const Signup = () => <AuthForm mode="signup" />;

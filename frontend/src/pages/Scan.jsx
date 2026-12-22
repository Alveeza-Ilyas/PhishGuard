import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { Alert, ResultView, Spinner } from "../components";

function ScanForm({ title, intro, children, onSubmit, busy, err }) {
  return (<form onSubmit={onSubmit} className="space-y-4"><div><h1 className="text-2xl font-bold text-white">{title}</h1><p className="text-sm text-slate-400">{intro}</p></div>
    <div className="card space-y-4"><Alert>{err}</Alert>{children}
      <p className="text-xs text-slate-500">Never paste passwords, OTPs, PINs or card numbers. Links are analysed as text and never opened.</p>
      <button className="btn" disabled={busy}>{busy ? "Analysing..." : "Scan now"}</button></div></form>);
}
export function UrlScanner() {
  const nav = useNavigate(); const [url, setUrl] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setErr(""); setBusy(true);
    try { const r = await api("/scan/url", { method: "POST", body: { url: url.trim() } }); nav(`/results/${r.id}`); } catch (x) { setErr(x.message); setBusy(false); } };
  return <ScanForm title="URL Scanner" intro="Check whether a link looks like phishing." onSubmit={submit} busy={busy} err={err}>
    <div><label className="label" htmlFor="u">URL</label><input id="u" className="input font-mono" required maxLength={2048} placeholder="https://example.com/login" value={url} onChange={(e) => setUrl(e.target.value)} /></div></ScanForm>;
}
export function EmailScanner() {
  const nav = useNavigate(); const [f, setF] = useState({ subject: "", body: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setErr(""); setBusy(true);
    try { const r = await api("/scan/email", { method: "POST", body: f }); nav(`/results/${r.id}`); } catch (x) { setErr(x.message); setBusy(false); } };
  return <ScanForm title="Email Scanner" intro="Paste a suspicious email's subject and body. Only a short link-free preview is saved." onSubmit={submit} busy={busy} err={err}>
    <div><label className="label" htmlFor="s">Subject</label><input id="s" className="input" maxLength={300} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
    <div><label className="label" htmlFor="b">Body</label><textarea id="b" className="input h-48" required maxLength={20000} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div></ScanForm>;
}
function useScan() {
  const { id } = useParams(); const [scan, setScan] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { api(`/scan/${id}`).then(setScan).catch((e) => setErr(e.message)); }, [id]);
  return { id, scan, err };
}
export function ScanResults() {
  const { scan, err } = useScan();
  if (err) return <Alert>{err}</Alert>; if (!scan) return <Spinner text="Loading result..." />;
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-white">Scan Result</h1><ResultView scan={scan} />
    <div className="flex flex-wrap gap-3"><Link className="btn" to={scan.type === "url" ? "/scan/url" : "/scan/email"}>Scan another</Link><Link className="btn-ghost" to={`/history/${scan.id}`}>Details &amp; feedback</Link></div></div>);
}
export function ScanDetails() {
  const { id, scan, err } = useScan(); const nav = useNavigate();
  const [fb, setFb] = useState({ rating: 5, comment: "", correct: "" }); const [msg, setMsg] = useState(""); const [ferr, setFerr] = useState("");
  if (err) return <Alert>{err}</Alert>; if (!scan) return <Spinner />;
  const del = async () => { if (window.confirm("Delete this scan permanently?")) { await api(`/scan/${id}`, { method: "DELETE" }); nav("/history"); } };
  const send = async (e) => { e.preventDefault(); setFerr(""); setMsg("");
    try { await api("/feedback", { method: "POST", body: { scan_id: Number(id), rating: Number(fb.rating), comment: fb.comment, correct: fb.correct === "" ? null : fb.correct === "yes" } }); setMsg("Thanks for your feedback!"); }
    catch (x) { setFerr(x.message); } };
  return (<div className="space-y-4"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-white">Scan Details</h1><button className="btn-danger" onClick={del}>Delete scan</button></div>
    <ResultView scan={scan} />
    <form onSubmit={send} className="card space-y-3"><h3 className="font-semibold text-white">Was this prediction correct?</h3><Alert>{ferr}</Alert><Alert kind="success">{msg}</Alert>
      <div className="flex flex-wrap gap-3"><select className="input !w-auto" value={fb.correct} onChange={(e) => setFb({ ...fb, correct: e.target.value })}><option value="">Not sure</option><option value="yes">Yes, correct</option><option value="no">No, incorrect</option></select>
        <select className="input !w-auto" value={fb.rating} onChange={(e) => setFb({ ...fb, rating: e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select></div>
      <textarea className="input" maxLength={1000} placeholder="Optional comment" value={fb.comment} onChange={(e) => setFb({ ...fb, comment: e.target.value })} /><button className="btn">Send feedback</button></form></div>);
}

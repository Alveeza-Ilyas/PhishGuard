import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Alert, Spinner, Title } from '../components/ui'
export default function UrlScanner() {
  const nav = useNavigate(); const [url, setUrl] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { const r = await api('/scan/url', { method: 'POST', body: { url } }); nav('/results', { state: { scan: r } }) } catch (x) { setErr(x.message) } finally { setBusy(false) } }
  return <div className="max-w-2xl"><Title sub="Paste a suspicious link. It is analysed as text and never opened.">URL Scanner</Title>
    <form onSubmit={submit} className="card space-y-4"><Alert>{err}</Alert><input className="input font-mono" placeholder="https://example.com/login" value={url} onChange={(e) => setUrl(e.target.value)} required maxLength={2048} />
      <button className="btn" disabled={busy}>Scan URL</button>{busy && <Spinner text="Analysing URL…" />}<p className="text-xs text-slate-500">Do not paste links that contain personal tokens. Query values are redacted before saving.</p></form></div>
}

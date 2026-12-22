import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Alert, Spinner, Title } from '../components/ui'
export default function EmailScanner() {
  const nav = useNavigate(); const [f, setF] = useState({ subject: '', body: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { const r = await api('/scan/email', { method: 'POST', body: f }); nav('/results', { state: { scan: r } }) } catch (x) { setErr(x.message) } finally { setBusy(false) } }
  return <div className="max-w-2xl"><Title sub="Paste the subject and body of a suspicious email.">Email Scanner</Title>
    <form onSubmit={submit} className="card space-y-4"><Alert>{err}</Alert><Alert kind="warning">Never paste passwords, OTPs, PINs or card numbers. The full email body is not stored.</Alert>
      <div><label className="label">Subject</label><input className="input" maxLength={300} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
      <div><label className="label">Body</label><textarea className="input h-48" required maxLength={20000} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
      <button className="btn" disabled={busy}>Scan email</button>{busy && <Spinner text="Analysing email…" />}</form></div>
}

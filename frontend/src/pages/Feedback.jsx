import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { Alert, Title } from '../components/ui'
export default function Feedback() {
  const [q] = useSearchParams(); const [f, setF] = useState({ rating: 5, comment: '', was_correct: '' }); const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
  const scan = q.get('scan')
  const submit = async (e) => { e.preventDefault(); setErr(''); setMsg(''); try { await api('/feedback', { method: 'POST', body: { rating: +f.rating, comment: f.comment, scan_id: scan ? +scan : null, was_correct: f.was_correct === '' ? null : f.was_correct === 'yes' } }); setMsg('Thank you for your feedback!'); setF({ rating: 5, comment: '', was_correct: '' }) } catch (x) { setErr(x.message) } }
  return <div className="max-w-xl"><Title sub={scan ? `About scan #${scan}` : 'Tell us how PhishGuard can improve'}>Feedback</Title>
    <form onSubmit={submit} className="card space-y-4"><Alert>{err}</Alert><Alert kind="success">{msg}</Alert>
      <div><label className="label">Rating</label><select className="input" value={f.rating} onChange={(e) => setF({ ...f, rating: e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}</select></div>
      {scan && <div><label className="label">Was the prediction correct?</label><select className="input" value={f.was_correct} onChange={(e) => setF({ ...f, was_correct: e.target.value })}><option value="">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select></div>}
      <div><label className="label">Comments</label><textarea className="input h-28" maxLength={2000} value={f.comment} onChange={(e) => setF({ ...f, comment: e.target.value })} /></div><button className="btn">Send feedback</button></form></div>
}

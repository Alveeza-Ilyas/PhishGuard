import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import { Alert, Title } from '../components/ui'
export default function Settings() {
  const { logout } = useAuth(); const nav = useNavigate(); const [p, setP] = useState({ current: '', new: '' }); const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
  const run = async (fn, ok) => { setErr(''); setMsg(''); try { await fn(); setMsg(ok) } catch (x) { setErr(x.message) } }
  return <div className="max-w-xl space-y-5"><Title sub="Security and data controls">Settings</Title><Alert>{err}</Alert><Alert kind="success">{msg}</Alert>
    <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/auth/password', { method: 'POST', body: p }); setP({ current: '', new: '' }) }, 'Password changed.') }}>
      <h3 className="font-semibold text-white">Change password</h3><input className="input" type="password" placeholder="Current password" required value={p.current} onChange={(e) => setP({ ...p, current: e.target.value })} />
      <input className="input" type="password" placeholder="New password (8+, letters and numbers)" required minLength={8} value={p.new} onChange={(e) => setP({ ...p, new: e.target.value })} /><button className="btn">Update password</button></form>
    <div className="card space-y-3"><h3 className="font-semibold text-white">Your data</h3>
      <button className="btn-danger" onClick={() => confirm('Delete all scan history?') && run(() => api('/history', { method: 'DELETE' }), 'Scan history deleted.')}>Delete my scan history</button>
      <button className="btn-danger ml-3" onClick={async () => { if (confirm('Permanently delete your account and all data?')) { await api('/auth/me', { method: 'DELETE' }); await logout(); nav('/') } }}>Delete my account</button></div></div>
}

import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../auth'
import { Alert, Stat, Title } from '../components/ui'
import { fmt } from '../util'
export default function Profile() {
  const { user, setUser } = useAuth(); const [name, setName] = useState(user.name); const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [st, setSt] = useState(null)
  useEffect(() => { api('/stats').then(setSt).catch(() => {}) }, [])
  const save = async (e) => { e.preventDefault(); setErr(''); setMsg(''); try { setUser(await api('/auth/me', { method: 'PATCH', body: { name } })); setMsg('Profile updated.') } catch (x) { setErr(x.message) } }
  return <div className="max-w-xl space-y-5"><Title sub={user.email}>User Profile</Title>
    <form onSubmit={save} className="card space-y-4"><Alert>{err}</Alert><Alert kind="success">{msg}</Alert><div><label className="label">Display name</label><input className="input" required value={name} onChange={(e) => setName(e.target.value)} /></div>
      <p className="text-sm text-slate-400">Role: {user.role} · Member since {fmt(user.created_at)}</p><button className="btn">Save</button></form>
    {st && <div className="grid grid-cols-2 gap-4"><Stat label="Your scans" value={st.total} /><Stat label="Phishing found" value={st.phishing} tone="text-red-300" /></div>}</div>
}

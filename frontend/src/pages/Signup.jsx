import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { Alert, Title } from '../components/ui'
export default function Signup() {
  const { signup } = useAuth(); const nav = useNavigate(); const [f, setF] = useState({ name: '', email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await signup(f.name, f.email, f.password); nav('/dashboard') } catch (x) { setErr(x.message) } finally { setBusy(false) } }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return <form onSubmit={submit} className="card mx-auto max-w-md space-y-4"><Title sub="Create your free account">Sign up</Title><Alert>{err}</Alert>
    <div><label className="label">Name</label><input className="input" required value={f.name} onChange={set('name')} /></div>
    <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
    <div><label className="label">Password (8+ characters, letters and numbers)</label><input className="input" type="password" required minLength={8} value={f.password} onChange={set('password')} /></div>
    <button className="btn w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button><p className="text-sm text-slate-400">Have an account? <Link className="text-teal-300" to="/login">Log in</Link></p></form>
}

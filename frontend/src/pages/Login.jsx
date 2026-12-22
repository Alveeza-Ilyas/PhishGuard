import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { Alert, Title } from '../components/ui'
export default function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { const u = await login(f.email, f.password); nav(u.role === 'admin' ? '/admin' : '/dashboard') } catch (x) { setErr(x.message) } finally { setBusy(false) } }
  return <form onSubmit={submit} className="card mx-auto max-w-md space-y-4"><Title sub="Welcome back">Log in</Title><Alert>{err}</Alert>
    <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
    <div><label className="label">Password</label><input className="input" type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
    <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button><p className="text-sm text-slate-400">No account? <Link className="text-teal-300" to="/signup">Sign up</Link></p></form>
}

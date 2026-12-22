import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { api } from '../api'
import { Alert, Spinner, Stat, Title } from '../components/ui'
import { COLORS, fmt } from '../util'
export default function Admin() {
  const [m, setM] = useState(null); const [users, setUsers] = useState([]); const [err, setErr] = useState('')
  const load = () => { api('/admin/metrics').then(setM).catch((e) => setErr(e.message)); api('/admin/users').then(setUsers).catch(() => {}) }
  useEffect(load, [])
  const act = (fn) => async () => { try { await fn(); load() } catch (e) { setErr(e.message) } }
  if (err && !m) return <Alert>{err}</Alert>
  if (!m) return <Spinner />
  const pie = Object.entries(m.distribution).map(([k, v]) => ({ name: k, value: v, color: COLORS[k] }))
  return <div className="space-y-5"><Title sub="Aggregate system statistics (admin only)">Admin Dashboard</Title><Alert>{err}</Alert>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total users" value={m.total_users} /><Stat label="Total scans" value={m.total_scans} /><Stat label="Feedback entries" value={m.feedback.count} /><Stat label="Avg rating" value={m.feedback.avg_rating ?? '—'} /></div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card"><h3 className="mb-2 font-semibold text-white">Scan categories</h3>{m.total_scans ? <ResponsiveContainer width="100%" height={220}><PieChart><Pie data={pie} dataKey="value" nameKey="name" outerRadius={80}>{pie.map((p) => <Cell key={p.name} fill={p.color} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer> : <p className="py-12 text-center text-slate-500">No scans yet</p>}
        <p className="mt-2 text-sm text-slate-400">Users judged predictions correct: {m.feedback.user_judged_correct} · incorrect: {m.feedback.user_judged_incorrect}</p></div>
      <div className="card"><h3 className="mb-2 font-semibold text-white">Models</h3>{m.models.map((x) => <div key={x.version} className="mb-3 rounded-lg bg-navy-900 p-3 text-sm"><p className="font-mono text-teal-300">{x.version}</p>
        {x.synthetic && <p className="text-amber-300">Synthetic data: metrics are NOT real-world performance.</p>}<p className="text-slate-400">Accuracy {x.metrics.accuracy} · Precision {x.metrics.precision} · Recall {x.metrics.recall} · F1 {x.metrics.f1}</p><p className="text-slate-500">Confusion matrix: {JSON.stringify(x.metrics.confusion_matrix)}</p></div>)}</div></div>
    <div className="card"><h3 className="mb-2 font-semibold text-white">Recent system activity</h3><ul className="space-y-1 text-sm">{m.recent_activity.map((a) => <li key={a.id} className="text-slate-300">{fmt(a.created_at)} · user #{a.user_id} · {a.kind.toUpperCase()} · {a.category} ({a.risk_score})</li>)}{!m.recent_activity.length && <li className="text-slate-500">No activity yet</li>}</ul></div>
    <div className="card overflow-x-auto"><h3 className="mb-2 font-semibold text-white">Users</h3><table className="w-full text-left text-sm"><thead className="text-slate-400"><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Scans</th><th /></tr></thead>
      <tbody>{users.map((u) => <tr key={u.id} className="border-t border-white/5"><td className="py-2">{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.scans}</td><td className="space-x-3 whitespace-nowrap">
        <button className="text-teal-300" onClick={act(() => api('/admin/users/' + u.id, { method: 'PATCH', body: { role: u.role === 'admin' ? 'user' : 'admin' } }))}>Make {u.role === 'admin' ? 'user' : 'admin'}</button>
        <button className="text-red-300" onClick={() => confirm('Delete this user and their data?') && act(() => api('/admin/users/' + u.id, { method: 'DELETE' }))()}>Delete</button></td></tr>)}</tbody></table></div></div>
}

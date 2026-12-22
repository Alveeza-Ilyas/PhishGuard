import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'
import { api } from '../api'
import { useAuth } from '../auth'
import { Alert, RiskBadge, Spinner, Stat, Title } from '../components/ui'
import { COLORS, fmt } from '../util'
export default function Dashboard() {
  const { user } = useAuth(); const [d, setD] = useState(null); const [err, setErr] = useState('')
  useEffect(() => { api('/stats').then(setD).catch((e) => setErr(e.message)) }, [])
  if (err) return <Alert>{err}</Alert>
  if (!d) return <Spinner />
  const pie = [['Safe', d.safe, COLORS.safe], ['Suspicious', d.suspicious, COLORS.suspicious], ['Phishing', d.phishing, COLORS.phishing]].map(([name, value, color]) => ({ name, value, color }))
  return <div className="space-y-5"><Title sub="Live statistics from your scan records">Welcome, {user.name}</Title>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total scans" value={d.total} /><Stat label="Safe" value={d.safe} tone="text-teal-300" /><Stat label="Suspicious" value={d.suspicious} tone="text-amber-300" /><Stat label="Phishing" value={d.phishing} tone="text-red-300" /></div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card"><h3 className="mb-2 font-semibold text-white">Risk distribution</h3>{d.total ? <ResponsiveContainer width="100%" height={240}><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>{pie.map((p) => <Cell key={p.name} fill={p.color} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer> : <p className="py-16 text-center text-slate-500">No scans yet</p>}</div>
      <div className="card"><h3 className="mb-2 font-semibold text-white">Activity (last 14 days)</h3><ResponsiveContainer width="100%" height={240}><AreaChart data={d.activity}><CartesianGrid stroke="#16294d" /><XAxis dataKey="date" tickFormatter={(x) => x.slice(5)} stroke="#64748b" /><YAxis allowDecimals={false} stroke="#64748b" /><Tooltip contentStyle={{ background: '#0a1428', border: '1px solid #16294d' }} /><Area dataKey="scans" stroke="#2dd4bf" fill="#14b8a655" /></AreaChart></ResponsiveContainer></div></div>
    <div className="card"><div className="mb-3 flex items-center justify-between"><h3 className="font-semibold text-white">Recent scans</h3><div className="space-x-3 text-sm"><Link className="text-teal-300" to="/scan/url">New URL scan</Link><Link className="text-teal-300" to="/scan/email">New email scan</Link></div></div>
      {d.recent.length ? <ul className="divide-y divide-white/5">{d.recent.map((s) => <li key={s.id} className="flex flex-wrap items-center gap-3 py-2 text-sm"><span className="uppercase text-slate-500">{s.kind}</span><Link to={'/history/' + s.id} className="min-w-0 flex-1 truncate font-mono hover:text-teal-300">{s.masked_input}</Link><RiskBadge category={s.category} /><span className="text-slate-500">{fmt(s.created_at)}</span></li>)}</ul> : <p className="text-slate-500">Nothing yet — run your first scan.</p>}</div></div>
}

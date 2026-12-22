import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { Alert, RiskBadge, Spinner, Title } from '../components/ui'
import { fmt } from '../util'
export default function History() {
  const [rows, setRows] = useState(null); const [kind, setKind] = useState(''); const [err, setErr] = useState('')
  const load = () => api('/history' + (kind ? '?kind=' + kind : '')).then(setRows).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [kind])
  const clear = async () => { if (confirm('Delete ALL your scan history? This cannot be undone.')) { await api('/history', { method: 'DELETE' }); load() } }
  const del = async (id) => { await api('/scan/' + id, { method: 'DELETE' }); load() }
  return <div><Title sub="Only you can see these scans.">Scan History</Title><Alert>{err}</Alert>
    <div className="mb-4 flex flex-wrap gap-2">{[['', 'All'], ['url', 'URLs'], ['email', 'Emails']].map(([k, t]) => <button key={k} onClick={() => setKind(k)} className={kind === k ? 'btn !py-1.5' : 'btn-ghost !py-1.5'}>{t}</button>)}<button className="btn-danger ml-auto !py-1.5" onClick={clear}>Delete all history</button></div>
    {!rows ? <Spinner /> : !rows.length ? <div className="card text-slate-400">No scans yet. <Link className="text-teal-300" to="/scan/url">Scan a URL</Link></div> :
      <div className="card overflow-x-auto !p-0"><table className="w-full text-left text-sm"><thead className="text-slate-400"><tr><th className="p-3">Type</th><th>Input</th><th>Risk</th><th>Score</th><th>Date</th><th /></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-white/5"><td className="p-3 uppercase">{r.kind}</td><td className="max-w-xs truncate font-mono">{r.masked_input}</td><td><RiskBadge category={r.category} /></td><td>{r.risk_score}</td><td className="whitespace-nowrap">{fmt(r.created_at)}</td>
          <td className="space-x-2 whitespace-nowrap p-3"><Link className="text-teal-300" to={'/history/' + r.id}>Details</Link><button className="text-red-300" onClick={() => del(r.id)}>Delete</button></td></tr>)}</tbody></table></div>}</div>
}

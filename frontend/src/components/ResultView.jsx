import { Link } from 'react-router-dom'
import { Gauge, RiskBadge, Alert } from './ui'
import { fmt } from '../util'
export default function ResultView({ s }) {
  return (
    <div className="space-y-5">
      <div className="card flex flex-col items-center gap-6 sm:flex-row">
        <Gauge score={s.risk_score} category={s.category} />
        <div className="min-w-0 flex-1 space-y-2">
          <RiskBadge category={s.category} />
          <p className="text-sm text-slate-400">{s.kind === 'url' ? 'Submitted URL (masked)' : 'Email preview (links removed)'}</p>
          <p className="break-all rounded-lg bg-navy-900 p-2 font-mono text-sm text-slate-200">{s.masked_input}</p>
          <p className="text-xs text-slate-500">Scanned {fmt(s.created_at)} · Model {s.model_version}</p>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="card"><h3 className="mb-2 font-semibold text-white">Detected warning signals</h3>
          {s.signals.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{s.signals.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="text-sm text-slate-400">No rule-based warning signals were found.</p>}</div>
        <div className="card"><h3 className="mb-2 font-semibold text-white">Recommended safety actions</h3><ul className="list-disc space-y-1 pl-5 text-sm">{s.recommendations.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      </div>
      <div className="card"><h3 className="mb-2 font-semibold text-white">Why this result?</h3><p className="text-sm">{s.explanation}</p>
        <h4 className="mt-4 text-sm font-semibold text-slate-300">Unavailable metadata</h4><ul className="list-disc pl-5 text-sm text-slate-400">{s.unavailable_metadata.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <Alert kind="warning">{s.disclaimer}</Alert>
      <div className="flex flex-wrap gap-3"><Link className="btn" to={s.kind === 'url' ? '/scan/url' : '/scan/email'}>Scan another</Link><Link className="btn-ghost" to={`/feedback?scan=${s.id}`}>Rate this result</Link><Link className="btn-ghost" to="/history">History</Link></div>
    </div>
  )
}

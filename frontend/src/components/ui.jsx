import { bucket } from '../util'
const badge = { safe: 'bg-teal-500/15 text-teal-300 border-teal-500/40', suspicious: 'bg-amber-500/15 text-amber-300 border-amber-500/40', phishing: 'bg-red-500/15 text-red-300 border-red-500/40' }
export const RiskBadge = ({ category }) => <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge[bucket(category)]}`}>{category}</span>
export const Spinner = ({ text = 'Working…' }) => <div className="flex items-center gap-3 text-slate-400"><span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />{text}</div>
export const Alert = ({ kind = 'error', children }) => children ? <div role="alert" className={`rounded-xl border px-4 py-3 text-sm ${kind === 'error' ? 'border-red-500/40 bg-red-500/10 text-red-200' : kind === 'success' ? 'border-teal-500/40 bg-teal-500/10 text-teal-200' : 'border-amber-500/40 bg-amber-500/10 text-amber-200'}`}>{children}</div> : null
export const Stat = ({ label, value, tone }) => <div className="card"><p className="text-sm text-slate-400">{label}</p><p className={`mt-1 text-3xl font-bold ${tone || 'text-white'}`}>{value}</p></div>
export const Title = ({ children, sub }) => <div className="mb-5"><h1 className="text-2xl font-bold text-white">{children}</h1>{sub && <p className="text-sm text-slate-400">{sub}</p>}</div>
export function Gauge({ score, category }) {
  const c = { safe: '#2dd4bf', suspicious: '#fbbf24', phishing: '#f87171' }[bucket(category)], r = 52, len = 2 * Math.PI * r
  return <svg viewBox="0 0 128 128" className="h-36 w-36"><circle cx="64" cy="64" r={r} fill="none" stroke="#16294d" strokeWidth="12" />
    <circle cx="64" cy="64" r={r} fill="none" stroke={c} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(score / 100) * len} ${len}`} transform="rotate(-90 64 64)" style={{ transition: 'stroke-dasharray .8s' }} />
    <text x="64" y="62" textAnchor="middle" fill="white" fontSize="30" fontWeight="700">{score}</text><text x="64" y="82" textAnchor="middle" fill="#94a3b8" fontSize="11">/ 100</text></svg>
}

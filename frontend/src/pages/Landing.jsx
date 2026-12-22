import { Link } from 'react-router-dom'
const F = [['🔗', 'URL Scanner', 'Analyses URL structure with a trained Random Forest. Links are never opened.'], ['✉️', 'Email Scanner', 'TF-IDF + Logistic Regression finds urgency, credential requests and impersonation.'], ['📊', 'Explainable results', 'Every score comes with plain-language reasons and safety actions.'], ['🔒', 'Privacy first', 'Sensitive URL parameters are redacted and email bodies are not stored.']]
export default function Landing() {
  return (
    <div className="space-y-14 py-8">
      <section className="mx-auto max-w-3xl text-center">
        <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-3 py-1 text-xs text-teal-300">AI-based phishing detection</span>
        <h1 className="mt-5 bg-gradient-to-r from-white to-teal-300 bg-clip-text text-4xl font-extrabold text-transparent sm:text-6xl">Stop phishing before you click.</h1>
        <p className="mt-4 text-lg text-slate-300">PhishGuard checks suspicious links and emails with machine learning and tells you exactly why.</p>
        <div className="mt-8 flex justify-center gap-3"><Link to="/signup" className="btn">Get started free</Link><Link to="/about" className="btn-ghost">Learn more</Link></div>
      </section>
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{F.map(([i, t, d]) => <div key={t} className="card transition hover:-translate-y-1"><div className="text-3xl">{i}</div><h3 className="mt-3 font-semibold text-white">{t}</h3><p className="mt-1 text-sm text-slate-400">{d}</p></div>)}</section>
    </div>
  )
}

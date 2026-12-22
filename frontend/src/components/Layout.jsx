import { useState } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
const link = ({ isActive }) => `block rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-teal-500/15 text-teal-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
export default function Layout() {
  const { user, logout } = useAuth(); const nav = useNavigate(); const [open, setOpen] = useState(false)
  const items = user ? [['/dashboard', 'Dashboard'], ['/scan/url', 'URL Scanner'], ['/scan/email', 'Email Scanner'], ['/history', 'Scan History'], ['/feedback', 'Feedback'], ['/profile', 'Profile'], ['/settings', 'Settings'], ...(user.role === 'admin' ? [['/admin', 'Admin']] : [])] : []
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#12305a_0%,#050b1a_55%)]">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-navy-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {user && <button className="text-slate-300 md:hidden" aria-label="menu" onClick={() => setOpen(!open)}>☰</button>}
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-400 to-blue-600">🛡</span>PhishGuard</Link>
          </div>
          <nav className="flex items-center gap-4 text-sm text-slate-300">
            <Link to="/about" className="hidden hover:text-white sm:inline">About</Link><Link to="/privacy" className="hidden hover:text-white sm:inline">Privacy</Link>
            {user ? <><span className="hidden text-slate-400 sm:inline">{user.name}</span><button className="btn-ghost !py-1.5" onClick={async () => { await logout(); nav('/') }}>Log out</button></>
              : <><Link to="/login" className="hover:text-white">Log in</Link><Link to="/signup" className="btn !py-1.5">Sign up</Link></>}
          </nav>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        {user && <aside className={`${open ? 'block' : 'hidden'} w-52 shrink-0 space-y-1 md:block`}>{items.map(([to, t]) => <NavLink key={to} to={to} className={link} onClick={() => setOpen(false)}>{t}</NavLink>)}</aside>}
        <main className="min-w-0 flex-1"><Outlet /></main>
      </div>
      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">PhishGuard — university Information Security project. Predictions are automated estimates, not guarantees.</footer>
    </div>
  )
}

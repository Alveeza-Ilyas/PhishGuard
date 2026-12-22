import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './auth'
import Layout from './components/Layout'
import Landing from './pages/Landing'; import Dashboard from './pages/Dashboard'; import UrlScanner from './pages/UrlScanner'
import EmailScanner from './pages/EmailScanner'; import Results from './pages/Results'; import Login from './pages/Login'
import Signup from './pages/Signup'; import History from './pages/History'; import ScanDetails from './pages/ScanDetails'
import Profile from './pages/Profile'; import Settings from './pages/Settings'; import Admin from './pages/Admin'
import Feedback from './pages/Feedback'; import About from './pages/About'; import Privacy from './pages/Privacy'
function Guard({ children, admin }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-10 text-slate-400">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}
const P = (el) => <Guard>{el}</Guard>
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} /><Route path="/about" element={<About />} /><Route path="/privacy" element={<Privacy />} />
        <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={P(<Dashboard />)} /><Route path="/scan/url" element={P(<UrlScanner />)} />
        <Route path="/scan/email" element={P(<EmailScanner />)} /><Route path="/results" element={P(<Results />)} />
        <Route path="/history" element={P(<History />)} /><Route path="/history/:id" element={P(<ScanDetails />)} />
        <Route path="/profile" element={P(<Profile />)} /><Route path="/settings" element={P(<Settings />)} />
        <Route path="/feedback" element={P(<Feedback />)} />
        <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

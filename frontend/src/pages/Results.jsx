import { Navigate, useLocation } from 'react-router-dom'
import ResultView from '../components/ResultView'
import { Title } from '../components/ui'
export default function Results() {
  const { state } = useLocation()
  if (!state?.scan) return <Navigate to="/scan/url" replace />
  return <div><Title sub="Result of your latest scan">Scan Results</Title><ResultView s={state.scan} /></div>
}

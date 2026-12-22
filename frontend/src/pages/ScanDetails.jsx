import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import ResultView from '../components/ResultView'
import { Alert, Spinner, Title } from '../components/ui'
export default function ScanDetails() {
  const { id } = useParams(); const nav = useNavigate(); const [s, setS] = useState(null); const [err, setErr] = useState('')
  useEffect(() => { api('/scan/' + id).then(setS).catch((e) => setErr(e.message)) }, [id])
  const del = async () => { if (confirm('Delete this scan?')) { await api('/scan/' + id, { method: 'DELETE' }); nav('/history') } }
  return <div><Title sub={`Scan #${id}`}>Scan Details</Title><Alert>{err}</Alert>{!s && !err && <Spinner />}{s && <><ResultView s={s} /><button className="btn-danger mt-4" onClick={del}>Delete this scan</button></>}</div>
}

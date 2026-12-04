import { LoadingSkeleton } from '../components/ui/skeleton';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import { ScanReport } from '../components/ScanReport';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';
import { api, ApiError } from '../utils/api';

interface ScanRecord {
  id: number;
  patient_name: string;
  patient_id_code: string;
  upload_timestamp: string;
  original_filename: string;
  original_image_url: string | null;
  diagnosis: {
    detection_result: string;
    model_confidence: number | null;
    heatmap_image_url: string | null;
    radiologist_notes: string;
  } | null;
}

export function ScanDetail() {
  const { scanId } = useParams();
  return (
    <div className="space-y-5">
      <Link to="/scan-history" className="inline-flex items-center gap-1 text-sm text-teal-700">
        <ChevronLeft className="size-4" /> Scan History
      </Link>
      {scanId && /^\d+$/.test(scanId) ? <Record key={scanId} id={scanId} /> : <p>Scan not found.</p>}
    </div>
  );
}

function Record({ id }: { id: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scan, setScan] = useState<ScanRecord | null>(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      try {
        const record: ScanRecord = await api.get(`/diagnostics/scans/${id}/`);
        if (!active) return;
        setScan(record);
        setError('');
        if (record.diagnosis?.detection_result === 'Pending') timer = setTimeout(load, 3000);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) setScan(null);
        setError(err instanceof ApiError && err.status === 404 ? 'Scan not found.' : 'Unable to load this scan.');
      }
    }
    load();
    return () => { active = false; clearTimeout(timer); };
  }, [id, revision]);

  async function deleteScan() {
    if (!window.confirm(`Delete scan #${id} and its findings?`)) return;
    setBusy(true);
    try {
      await api.delete(`/diagnostics/${id}/`);
      navigate('/scan-history', { replace: true });
    } catch {
      setError('Unable to delete this scan.');
      setBusy(false);
    }
  }

  async function retryScan() {
    setBusy(true);
    try {
      await api.post(`/diagnostics/${id}/retry/`);
      setScan(current => current?.diagnosis ? {
        ...current, diagnosis: { ...current.diagnosis, detection_result: 'Pending' },
      } : current);
      setRevision(v => v + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to retry this diagnosis.');
    } finally {
      setBusy(false);
    }
  }

  if (!scan) return error ? (
    <div className="space-y-3"><p role="alert">{error}</p>
      <Button variant="outline" onClick={() => { setError(''); setRevision(v => v + 1); }}>Reload scan</Button>
    </div>
  ) : <LoadingSkeleton label="Loading scan…" />;

  const diagnosis = scan.diagnosis;
  const confidence = diagnosis?.model_confidence;
  return (
    <>
      <header>
        <h2 className="text-2xl font-bold">Scan #{scan.id}</h2>
        <p className="font-medium">{scan.patient_name} ({scan.patient_id_code})</p>
        <p className="text-sm text-slate-500">{new Date(scan.upload_timestamp).toLocaleString()} · {scan.original_filename}</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { label: 'Original X-ray', url: scan.original_image_url },
          { label: 'Grad-CAM heatmap', url: diagnosis?.heatmap_image_url },
        ].map(({ label, url }) => (
          <Card key={label} className="space-y-3 p-4">
            <h3 className="font-semibold">{label}</h3>
            {url ? <a href={url} target="_blank" rel="noreferrer">
              <img src={url} alt={label} className="h-64 w-full rounded bg-slate-950 object-contain" />
            </a> : <p className="text-sm text-slate-500">Image unavailable.</p>}
          </Card>
        ))}
      </div>
      <Card className="space-y-4 p-5">
        <h3 className="font-semibold">AI finding</h3>
        <p role="status">{diagnosis?.detection_result || 'Unavailable'}
          {(diagnosis?.detection_result === 'Positive' || diagnosis?.detection_result === 'Negative') &&
            confidence != null && ` · ${(confidence * 100).toFixed(1)}% confidence`}
        </p>
        {diagnosis ? <ScanReport scanId={scan.id} savedNotes={diagnosis.radiologist_notes}
          canEdit={user?.role === 'admin' || user?.role === 'radiologist'} />
          : <p className="text-sm text-slate-500">No radiologist notes recorded.</p>}
      </Card>
      {error && <div className="space-y-2">
        <p role="alert" className="text-sm text-red-700">{error}</p>
        <Button variant="outline" onClick={() => setRevision(v => v + 1)}>Refresh scan</Button>
      </div>}
      {user?.role === 'radiologist' && diagnosis?.detection_result === 'Failed' &&
        <Button disabled={busy} onClick={retryScan}>Retry diagnosis</Button>}
      {user?.role === 'admin' &&
        <Button variant="danger" disabled={busy} onClick={deleteScan}>Delete X-ray record</Button>}
    </>
  );
}

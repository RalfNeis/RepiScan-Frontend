import { useId, useState } from 'react';
import { FileDown } from 'lucide-react';
import { Button } from './ui/button';
import { api } from '../utils/api';

export function ScanReport({ scanId, savedNotes, canEdit }: {
  scanId: number;
  savedNotes: string;
  canEdit: boolean;
}) {
  const editorId = useId();
  const [draft, setDraft] = useState(savedNotes);
  const [lastSaved, setLastSaved] = useState(savedNotes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function saveNotes(download: boolean) {
    setBusy(true);
    setError('');
    setSaved(false);
    let saving = canEdit && draft !== lastSaved;
    try {
      if (saving) {
        await api.patch(`/diagnostics/${scanId}/`, { radiologist_notes: draft });
        setLastSaved(draft);
        setSaved(true);
        saving = false;
      }
      if (!download) return;
      const response = await fetch(`/api/diagnostics/${scanId}/export/`, { credentials: 'include' });
      if (!response.ok || !response.headers.get('Content-Type')?.startsWith('application/pdf')) {
        throw new Error('PDF unavailable');
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `scan_${scanId}_report.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(saving
        ? 'Could not save your notes. Your draft is still here. Please retry.'
        : 'Could not download the PDF. Retry to download the report.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <label htmlFor={editorId} className="text-sm font-medium text-slate-700">Radiologist Notes</label>
      {canEdit ? (
        <textarea id={editorId} value={draft} onChange={e => { setDraft(e.target.value); setSaved(false); }}
          disabled={busy} placeholder="Add clinical observations here..."
          className="w-full h-24 rounded-md border border-slate-300 px-3 py-2 text-sm" />
      ) : <p className="whitespace-pre-wrap text-sm">{savedNotes || 'No notes recorded.'}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {saved && <p role="status" className="text-sm text-teal-700">Notes saved.</p>}
      {canEdit && draft !== lastSaved && (
        <Button variant="outline" disabled={busy} onClick={() => saveNotes(false)}>Save notes</Button>
      )}
      <Button className="w-full gap-2" disabled={busy} onClick={() => saveNotes(true)}>
        <FileDown className="h-4 w-4" />
        {busy ? 'Preparing PDF…' : error ? 'Retry PDF export' : 'Export PDF Report'}
      </Button>
    </div>
  );
}

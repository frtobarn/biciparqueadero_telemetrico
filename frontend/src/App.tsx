import { useEffect, useState } from 'react';
import {
  fetchHealth,
  fetchSignals,
  createSignal,
  clearSignals,
  type HealthView,
  type TelemetrySignal,
} from './api/index.ts';
import { SystemStatusPanel } from './components/SystemStatusPanel.tsx';
import { WriteSignalForm } from './components/WriteSignalForm.tsx';
import { SignalsTable } from './components/SignalsTable.tsx';

// Panel de estado + lista de señales recibidas desde el edge vía MQTT y persistidas
// en MongoDB. Demuestra el flujo completo: edge -> MQTT -> backend -> DB -> UI.
export function App() {
  const [health, setHealth] = useState<HealthView | null>(null);
  const [signals, setSignals] = useState<TelemetrySignal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const [h, s] = await Promise.all([fetchHealth(), fetchSignals(20)]);
      setHealth(h);
      setSignals(s.signals);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'error desconocido');
    }
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    try {
      await createSignal(note.trim());
      setNote('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'error al escribir');
    } finally {
      setBusy(false);
    }
  }

  async function onClear() {
    setBusy(true);
    try {
      await clearSignals();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'error al borrar');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 3000); // refresco en vivo
    return () => clearInterval(id);
  }, []);

  return (
    <main className="container">
      <h1>🚲 BikeGuardian — Walking Skeleton</h1>
      <SystemStatusPanel health={health} error={error} />
      <WriteSignalForm
        note={note}
        busy={busy}
        onNoteChange={setNote}
        onSubmit={onCreate}
        onClear={onClear}
      />
      <SignalsTable signals={signals} />
    </main>
  );
}

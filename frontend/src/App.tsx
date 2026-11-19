import { useEffect, useState } from 'react';
import {
  fetchHealth,
  fetchSignals,
  createSignal,
  clearSignals,
  type HealthView,
  type TelemetrySignal,
} from './api';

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

      <section className="panel">
        <h2>Estado del sistema</h2>
        {error && <p className="error">Sin conexión con la API: {error}</p>}
        {health ? (
          <ul>
            <li>API: <strong>{health.status}</strong></li>
            <li>Base de datos: <strong>{health.database}</strong></li>
            <li>Hora del servidor: {new Date(health.time).toLocaleTimeString()}</li>
          </ul>
        ) : (
          !error && <p>Consultando…</p>
        )}
      </section>

      <section className="panel">
        <h2>Escribir en la base de datos</h2>
        <form className="write-form" onSubmit={onCreate}>
          <input
            type="text"
            placeholder="Nota / estado a guardar…"
            value={note}
            maxLength={120}
            onChange={(e) => setNote(e.target.value)}
            disabled={busy}
          />
          <button type="submit" disabled={busy || !note.trim()}>
            Guardar
          </button>
          <button type="button" className="danger" onClick={onClear} disabled={busy}>
            Borrar señales
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Señales recibidas ({signals.length})</h2>
        {signals.length === 0 ? (
          <p>Aún no llegan señales del nodo de borde…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nodo</th>
                <th>Estado</th>
                <th>Uptime (s)</th>
                <th>Observado</th>
              </tr>
            </thead>
            <tbody>
              {signals.map((s) => (
                <tr key={s.messageId}>
                  <td>{s.nodeId}</td>
                  <td>{s.status}</td>
                  <td>{s.uptimeSeconds ?? '—'}</td>
                  <td>{new Date(s.observedAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

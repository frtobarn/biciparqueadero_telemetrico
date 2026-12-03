import type { TelemetrySignal } from '../api/index.ts';

interface SignalsTableProps {
  signals: TelemetrySignal[];
}

// Tabla de señales recibidas desde el edge vía MQTT y persistidas en MongoDB.
export function SignalsTable({ signals }: SignalsTableProps) {
  return (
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
  );
}

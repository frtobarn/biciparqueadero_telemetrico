import type { HealthView } from '../api/index.ts';

interface SystemStatusPanelProps {
  health: HealthView | null;
  error: string | null;
}

// Panel de estado de la API y la base de datos (health check del backend).
export function SystemStatusPanel({ health, error }: SystemStatusPanelProps) {
  return (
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
  );
}

// Único módulo que habla con la API. El proxy de Vite redirige /api -> backend.

export interface HealthView {
  status: string;
  database: string;
  time: string;
}

export interface TelemetrySignal {
  messageId: string;
  nodeId: string;
  schemaVersion: number;
  status: string;
  uptimeSeconds: number | null;
  observedAt: string;
  receivedAt: string;
}

export interface SignalsView {
  count: number;
  signals: TelemetrySignal[];
}

export async function fetchHealth(): Promise<HealthView> {
  const res = await fetch('/api/v1/health');
  if (!res.ok) throw new Error(`health ${res.status}`);
  return res.json();
}

export async function fetchSignals(limit = 20): Promise<SignalsView> {
  const res = await fetch(`/api/v1/signals?limit=${limit}`);
  if (!res.ok) throw new Error(`signals ${res.status}`);
  return res.json();
}

export async function createSignal(note: string): Promise<void> {
  const res = await fetch('/api/v1/signals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note }),
  });
  if (!res.ok) throw new Error(`create ${res.status}`);
}

export async function clearSignals(): Promise<void> {
  const res = await fetch('/api/v1/signals', { method: 'DELETE' });
  if (!res.ok) throw new Error(`clear ${res.status}`);
}

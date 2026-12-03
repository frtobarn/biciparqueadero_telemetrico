// Puerto de persistencia de telemetría (ADR-0003: core define interfaces, la
// infraestructura las implementa). El caso de uso depende de esta interfaz, no
// del driver de MongoDB.

// Señal de salud persistida (fuente de verdad que consulta la PWA).
export interface TelemetrySignal {
  messageId: string;
  nodeId: string;
  schemaVersion: number;
  status: string;
  uptimeSeconds: number | null;
  observedAt: Date;
  receivedAt: Date;
}

export interface TelemetrySignalRepository {
  // Reclama atómicamente el messageId para descartar duplicados de QoS 1.
  // Devuelve true si es nuevo (ACCEPTED), false si ya existía (DUPLICATE).
  claim(messageId: string, nodeId: string, observedAt: Date): Promise<boolean>;
  saveSignal(signal: TelemetrySignal): Promise<void>;
  findRecentSignals(limit?: number): Promise<TelemetrySignal[]>;
  deleteAllSignals(): Promise<number>;
}

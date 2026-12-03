// Puerto de persistencia de telemetría (ADR-0003: core define interfaces, la
// infraestructura las implementa). El caso de uso depende de esta interfaz, no
// del driver de MongoDB.

import type { TelemetryMessageRepository } from './telemetry-message-repository.ts';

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

export interface TelemetrySignalRepository extends TelemetryMessageRepository {
  saveSignal(signal: TelemetrySignal): Promise<void>;
  findRecentSignals(limit?: number): Promise<TelemetrySignal[]>;
  deleteAllSignals(): Promise<number>;
}

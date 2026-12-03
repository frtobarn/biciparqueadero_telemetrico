// Caso de uso de ingesta de telemetría (capa core, independiente de transporte).
// Recibe una observación ya validada y la persiste de forma idempotente.
// No conoce MQTT ni Fastify ni el driver de MongoDB: solo habla con el puerto.

import { randomUUID } from 'node:crypto';
import type {
  TelemetrySignal,
  TelemetrySignalRepository,
} from '../ports/telemetry-signal-repository.ts';

// Observación ya validada que entra al caso de uso (desde MQTT o HTTP).
export interface TelemetryObservation {
  messageId: string;
  nodeId: string;
  schemaVersion: number;
  status: string;
  uptimeSeconds: number | null;
  observedAt: Date;
}

export type IngestionResult = 'ACCEPTED' | 'DUPLICATE' | 'CREATED';

export interface IngestionSummary {
  result: IngestionResult;
  messageId: string;
}

export interface ClearSummary {
  result: 'CLEARED';
  deleted: number;
}

export interface TelemetryIngestionService {
  accept(observation: TelemetryObservation): Promise<IngestionSummary>;
  createManualSignal(input: { note?: string }): Promise<IngestionSummary>;
  listRecentSignals(limit?: number): Promise<TelemetrySignal[]>;
  clearSignals(): Promise<ClearSummary>;
}

export function createTelemetryIngestionService(
  repository: TelemetrySignalRepository,
): TelemetryIngestionService {
  return {
    // Devuelve 'ACCEPTED' o 'DUPLICATE' (ObservationProcessingSummary simplificado).
    async accept(observation) {
      const { messageId, nodeId, observedAt } = observation;

      const receivedAt = new Date();
      const isNew = await repository.claim(messageId, receivedAt);
      if (!isNew) {
        return { result: 'DUPLICATE', messageId };
      }

      await repository.saveSignal({
        messageId,
        nodeId,
        schemaVersion: observation.schemaVersion,
        status: observation.status,
        uptimeSeconds: observation.uptimeSeconds ?? null,
        observedAt,
        receivedAt,
      });

      return { result: 'ACCEPTED', messageId };
    },

    // Crea una señal escrita manualmente desde la PWA (demostración de escritura).
    // Reutiliza el mismo flujo idempotente que la ingesta MQTT.
    async createManualSignal({ note }) {
      const observedAt = new Date();
      const messageId = randomUUID();

      await repository.claim(messageId, observedAt);
      await repository.saveSignal({
        messageId,
        nodeId: 'manual',
        schemaVersion: 1,
        status: note && note.trim() ? note.trim().slice(0, 120) : 'MANUAL',
        uptimeSeconds: null,
        observedAt,
        receivedAt: new Date(),
      });

      return { result: 'CREATED', messageId };
    },

    async listRecentSignals(limit) {
      return repository.findRecentSignals(limit);
    },

    async clearSignals() {
      const deleted = await repository.deleteAllSignals();
      return { result: 'CLEARED', deleted };
    },
  };
}

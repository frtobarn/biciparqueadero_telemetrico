// Caso de uso de ingesta de telemetría (capa core, independiente de transporte).
// Recibe una observación ya validada y la persiste de forma idempotente.
// No conoce MQTT ni Fastify ni el driver de MongoDB: solo habla con el puerto.

import { randomUUID } from 'node:crypto';
import type {
  TelemetrySignal,
  TelemetrySignalRepository,
} from '../ports/telemetry-signal-repository.ts';
import type { ParkingOccupancyPort } from '../ports/parking-occupancy-port.ts';
import type { ObservationOutcome } from '../domain/observation-outcome.ts';

// Observación ya validada que entra al caso de uso (desde MQTT o HTTP).
export interface TelemetryObservation {
  messageId: string;
  nodeId: string;
  schemaVersion: number;
  status: string;
  uptimeSeconds: number | null;
  observedAt: Date;
}

export type IngestionResult = 'ACCEPTED' | 'DUPLICATE' | 'REJECTED';

export interface IngestionSummary {
  result: IngestionResult;
  messageId?: string;
}

export interface AcceptedObservationSummary {
  result: 'ACCEPTED' | 'DUPLICATE';
  messageId: string;
}

export interface ManualSignalSummary {
  result: 'CREATED';
  messageId: string;
}

export interface ClearSummary {
  result: 'CLEARED';
  deleted: number;
}

export interface TelemetryIngestionService {
  ingest(
    payload: unknown,
    expectedNodeId?: string
  ): Promise<IngestionSummary>;
  accept(observation: TelemetryObservation): Promise<AcceptedObservationSummary>;
  createManualSignal(input: { note?: string }): Promise<ManualSignalSummary>;
  listRecentSignals(limit?: number): Promise<TelemetrySignal[]>;
  clearSignals(): Promise<ClearSummary>;
}

interface NodeTelemetryPayload {
  schemaVersion: 1;
  nodeId: string;
  messageId: string;
  timestamp: string;
  occupiedCount: number;
  cameraHealthy: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNodeTelemetryPayload(
  value: unknown,
  expectedNodeId?: string
): value is NodeTelemetryPayload {
  if (!isRecord(value)) {
    return false;
  }

  const timestamp = value.timestamp;
  const isIsoTimestamp =
    typeof timestamp === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i
      .test(timestamp);
  const parsedTimestamp = isIsoTimestamp ? Date.parse(timestamp) : NaN;

  return value.schemaVersion === 1 &&
    typeof value.nodeId === 'string' &&
    value.nodeId.trim().length > 0 &&
    (expectedNodeId === undefined || value.nodeId === expectedNodeId) &&
    typeof value.messageId === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      .test(value.messageId) &&
    isIsoTimestamp &&
    Number.isFinite(parsedTimestamp) &&
    typeof value.occupiedCount === 'number' &&
    Number.isSafeInteger(value.occupiedCount) &&
    value.occupiedCount >= 0 &&
    typeof value.cameraHealthy === 'boolean';
}

export function createTelemetryIngestionService(
  repository: TelemetrySignalRepository,
  parkingOccupancyPort?: ParkingOccupancyPort,
): TelemetryIngestionService {
  return {
    async ingest(payload, expectedNodeId) {
      const messageId =
        isRecord(payload) && typeof payload.messageId === 'string'
          ? payload.messageId
          : undefined;
      if (!isNodeTelemetryPayload(payload, expectedNodeId)) {
        return { result: 'REJECTED', messageId };
      }

      if (parkingOccupancyPort === undefined) {
        throw new Error('ParkingOccupancyPort no está configurado');
      }

      const receivedAt = new Date();
      const isNew = await repository.claim(payload.messageId, receivedAt);
      if (!isNew) {
        return { result: 'DUPLICATE', messageId: payload.messageId };
      }

      const observedAt = new Date(payload.timestamp);
      const outcome: ObservationOutcome = payload.cameraHealthy
        ? {
            kind: 'OCCUPANCY_COUNT',
            messageId: payload.messageId,
            nodeId: payload.nodeId,
            occupiedCount: payload.occupiedCount,
            observedAt,
          }
        : {
            kind: 'READER_FAULT',
            messageId: payload.messageId,
            nodeId: payload.nodeId,
            errorCode: 'CAMERA_FAULT',
            observedAt,
          };

      await parkingOccupancyPort.updateFromObservation(outcome);
      return { result: 'ACCEPTED', messageId: payload.messageId };
    },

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

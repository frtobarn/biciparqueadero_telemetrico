// Adaptador de persistencia MongoDB para el esqueleto (implementa el puerto
// de telemetría usado por el caso de uso). Driver nativo vía @fastify/mongodb
// (ADR-0004: sin Mongoose). El acceso a datos vive solo en esta capa (ADR-0003).

import type { Db } from 'mongodb';
import type {
  TelemetrySignal,
  TelemetrySignalRepository,
} from '../../core/ports/telemetry-signal-repository.ts';

import { MongoTelemetryMessageRepository, type ProcessedTelemetryMessage } from './MongoTelemetryMessageRepository.ts';

export function createTelemetrySignalRepository(db: Db): TelemetrySignalRepository {
  const processed = new MongoTelemetryMessageRepository(
    db.collection<ProcessedTelemetryMessage>('processed_telemetry_messages'),
  );
  // Telemetría cruda recibida del edge (ADR-0004: "telemetría cruda"; en el skeleton
  // es una colección estándar, su migración a Time Series es trabajo futuro del ADR).
  const signals = db.collection<TelemetrySignal>('telemetry_raw');

  return {
    // Reclama atómicamente el messageId para descartar duplicados de QoS 1.
    // Devuelve true si es nuevo (ACCEPTED), false si ya existía (DUPLICATE).
    async claim(messageId, receivedAt) {
      return processed.claim(messageId, receivedAt);
    },

    // Persiste la señal de salud recibida (fuente de verdad que consulta la PWA).
    async saveSignal(signal) {
      await signals.insertOne(signal);
    },

    // Últimas señales para el frontend (orden descendente por marca de tiempo).
    async findRecentSignals(limit = 20) {
      return signals
        .find({}, { projection: { _id: 0 } })
        .sort({ observedAt: -1 })
        .limit(limit)
        .toArray();
    },

    // Borra las señales de la demo sin invalidar las claves de idempotencia.
    async deleteAllSignals() {
      const { deletedCount } = await signals.deleteMany({});
      return deletedCount;
    },
  };
}

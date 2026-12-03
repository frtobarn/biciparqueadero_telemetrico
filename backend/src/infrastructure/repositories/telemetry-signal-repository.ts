// Adaptador de persistencia MongoDB para el esqueleto (implementa el puerto
// de telemetría usado por el caso de uso). Driver nativo vía @fastify/mongodb
// (ADR-0004: sin Mongoose). El acceso a datos vive solo en esta capa (ADR-0003).

import type { Db } from 'mongodb';
import type {
  TelemetrySignal,
  TelemetrySignalRepository,
} from '../../core/ports/telemetry-signal-repository.ts';

// Documento de control de idempotencia (processed_telemetry_messages).
interface ProcessedMessageDoc {
  _id: string;
  nodeId: string;
  observedAt: Date;
  claimedAt: Date;
}

// Error del driver de MongoDB con código numérico (p. ej. 11000 = clave duplicada).
function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  );
}

export function createTelemetrySignalRepository(db: Db): TelemetrySignalRepository {
  const processed = db.collection<ProcessedMessageDoc>('processed_telemetry_messages');
  // Telemetría cruda recibida del edge (ADR-0004: "telemetría cruda"; en el skeleton
  // es una colección estándar, su migración a Time Series es trabajo futuro del ADR).
  const signals = db.collection<TelemetrySignal>('telemetry_raw');

  return {
    // Reclama atómicamente el messageId para descartar duplicados de QoS 1.
    // Devuelve true si es nuevo (ACCEPTED), false si ya existía (DUPLICATE).
    async claim(messageId, nodeId, observedAt) {
      try {
        await processed.insertOne({
          _id: messageId,
          nodeId,
          observedAt,
          claimedAt: new Date(),
        });
        return true;
      } catch (err) {
        if (isDuplicateKeyError(err)) return false; // clave duplicada
        throw err;
      }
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

    // Borra todas las señales y el registro de idempotencia (para la demo:
    // vaciar y ver cómo se vuelven a llenar con lo que publica el edge).
    async deleteAllSignals() {
      const { deletedCount } = await signals.deleteMany({});
      await processed.deleteMany({});
      return deletedCount;
    },
  };
}

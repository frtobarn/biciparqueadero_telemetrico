// Adaptador de persistencia MongoDB para el esqueleto (implementa el "puerto"
// de telemetría usado por el caso de uso). Driver nativo vía @fastify/mongodb
// (ADR-0004: sin Mongoose). El acceso a datos vive solo en esta capa (ADR-0003).

export function createTelemetrySignalRepository(db) {
  const processed = db.collection('processed_telemetry_messages');
  const signals = db.collection('telemetry_signals');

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
        if (err && err.code === 11000) return false; // clave duplicada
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

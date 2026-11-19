// Inicialización de MongoDB — se ejecuta UNA sola vez, cuando el volumen está vacío.
// Crea las colecciones mínimas del Walking Skeleton con sus índices clave,
// alineadas con el diseño (02_Interaction_and_Data_Design, sección 2.2).
//
// Colecciones del esqueleto:
//  - processed_telemetry_messages: control de idempotencia por messageId (ADR-0003).
//  - telemetry_signals: señal de salud recibida del edge, con marca de tiempo
//    (lo que el frontend consulta para demostrar el flujo end-to-end).

const dbName = process.env.MONGO_INITDB_DATABASE || 'bike_guardian';
const database = db.getSiblingDB(dbName);

// Idempotencia de mensajes MQTT (QoS 1 puede reentregar duplicados).
database.createCollection('processed_telemetry_messages');
database.processed_telemetry_messages.createIndex(
  { claimedAt: 1 },
  { name: 'ttl_claimedAt_24h', expireAfterSeconds: 60 * 60 * 24 }
);

// Señales de salud/telemetría persistidas (fuente de verdad que consulta la PWA).
database.createCollection('telemetry_signals');
database.telemetry_signals.createIndex({ nodeId: 1, observedAt: -1 });
database.telemetry_signals.createIndex(
  { messageId: 1 },
  { name: 'uniq_messageId', unique: true }
);

print(`[init-mongo] Base '${dbName}' inicializada: colecciones e índices creados.`);

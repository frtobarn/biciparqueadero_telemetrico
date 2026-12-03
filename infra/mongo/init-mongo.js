// Inicialización de MongoDB — se ejecuta UNA sola vez, cuando el volumen está vacío.
// Crea las colecciones mínimas del Walking Skeleton con sus índices clave,
// alineadas con el diseño (02_Interaction_and_Data_Design, sección 2.2).
//
// Colecciones del esqueleto:
//  - processed_telemetry_messages: control de idempotencia por messageId (ADR-0003).
//  - telemetry_raw: telemetría cruda recibida del edge, con marca de tiempo
//    (ADR-0004: "telemetría cruda"; lo que el frontend consulta en el skeleton).
//    Su migración a una colección Time Series queda como trabajo futuro (ADR-0004).

const dbName = process.env.MONGO_INITDB_DATABASE || 'bike_guardian';
const database = db.getSiblingDB(dbName);

// Idempotencia de mensajes MQTT (QoS 1 puede reentregar duplicados).
database.createCollection('processed_telemetry_messages');
database.processed_telemetry_messages.createIndex(
  { claimedAt: 1 },
  { name: 'ttl_claimedAt_24h', expireAfterSeconds: 60 * 60 * 24 }
);

// Telemetría cruda persistida (fuente de verdad que consulta la PWA en el skeleton).
database.createCollection('telemetry_raw');
database.telemetry_raw.createIndex({ nodeId: 1, observedAt: -1 });
database.telemetry_raw.createIndex(
  { messageId: 1 },
  { name: 'uniq_messageId', unique: true }
);

print(`[init-mongo] Base '${dbName}' inicializada: colecciones e índices creados.`);

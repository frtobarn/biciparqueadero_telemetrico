// Inicialización de MongoDB — se ejecuta UNA sola vez, cuando el volumen está vacío.
// Crea las colecciones mínimas del Walking Skeleton con sus índices clave,
// alineadas con el diseño (02_Interaction_and_Data_Design, sección 2.2).
//
// Colecciones del esqueleto:
//  - processed_telemetry_messages: control de idempotencia por messageId (ADR-0003).
//  - telemetry_raw: telemetría cruda recibida del edge, con marca de tiempo
//    (ADR-0004: "telemetría cruda"; lo que el frontend consulta en el skeleton).
//    Su migración a una colección Time Series queda como trabajo futuro (ADR-0004).


// La imagen oficial de MongoDB utiliza "test" como base de
// inicialización predeterminada. BikeGuardian requiere
// explícitamente la base bike_guardian.
//const dbName = process.env.MONGO_INITDB_DATABASE || 'bike_guardian';
const dbName = 'bike_guardian';
const database = db.getSiblingDB(dbName);

// Idempotencia de mensajes MQTT (QoS 1 puede reentregar duplicados).
if (!database.getCollectionNames().includes('processed_telemetry_messages')) {
    database.createCollection('processed_telemetry_messages');
}
database.processed_telemetry_messages.createIndex(
    { claimedAt: 1 },
    { name: 'ttl_claimedAt_24h', expireAfterSeconds: 60 * 60 * 24 }
);

// Telemetría cruda persistida (fuente de verdad que consulta la PWA en el skeleton).
if (!database.getCollectionNames().includes('telemetry_raw')) {
    database.createCollection('telemetry_raw');
}
database.telemetry_raw.createIndex({ nodeId: 1, observedAt: -1 });
database.telemetry_raw.createIndex(
    { messageId: 1 },
    { name: 'uniq_messageId', unique: true }
);

print(`[init-mongo] Base '${dbName}' inicializada: colecciones e indices creados.`);

//T-DB-01 — Colección bicycle_parking_lots + seed + índices
if (!database.getCollectionNames().includes('bicycle_parking_lots')) {
    database.createCollection('bicycle_parking_lots');
}

const lots = database.getCollection('bicycle_parking_lots');

lots.createIndex(
    { assignedNodeId: 1 },
    { unique: true, name: 'uniq_assignedNodeId' }
);

lots.createIndex(
    { name: 1 },
    { unique: true, name: 'uniq_name' }
);

const seedLots = [
    {
        _id: 'lot_401_ingenieria',
        name: 'Biciparqueadero Edificio 401 - Ingeniería',
        assignedNodeId: 'node_ing_401',
        location: {
            buildingCode: '401',
            latitude: 4.63712,
            longitude: -74.08285
        },
        maxCapacity: 50,
        currentOccupied: 38,
        availabilityStatus: 'AVAILABLE',
        lastUpdatedAt: new Date('2026-11-24T08:15:30.000Z')
    },
    {
        _id: 'lot_453_ciencias',
        name: 'Biciparqueadero Edificio 453 - Ciencias',
        assignedNodeId: 'node_ciencias_453',
        location: {
            buildingCode: '453',
            latitude: 4.63801,
            longitude: -74.08410
        },
        maxCapacity: 30,
        currentOccupied: 30,
        availabilityStatus: 'FULL',
        lastUpdatedAt: new Date('2026-11-24T08:14:10.000Z')
    }
];

for (const lot of seedLots) {
    lots.updateOne(
        { _id: lot._id },
        { $setOnInsert: lot },
        { upsert: true }
    );
}

print('[init-mongo] Parqueaderos, indices y seed verificados.');

//T-DB-01 puede o requiere que la máquina ejecute los comandos con docker Desktop ejecutando

//Comprobar T-DB-01
//Aplicar el script a MongoDB
//docker compose exec -T mongodb mongosh --quiet bike_guardian infra/mongo/init-mongo.js

//Verificar colección e índices
//docker compose exec mongodb mongosh bike_guardian --eval "db.bicycle_parking_lots.getIndexes()"

//Confirmar las semillas
//docker compose exec mongodb mongosh bike_guardian --eval "db.bicycle_parking_lots.find().pretty()"

//Confirmar la política TTL
//docker compose exec mongodb mongosh bike_guardian --eval "db.processed_telemetry_messages.getIndexes()"
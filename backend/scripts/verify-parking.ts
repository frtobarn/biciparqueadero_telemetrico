import assert from 'node:assert/strict';
import { MongoClient, type Document } from 'mongodb';

// REQ-USR-002 / Contratos 3 y 4. Verificación de solo lectura.
// Ejecutar después de inicializar MongoDB y antes de publicar telemetría.
const EXPECTED_SEEDS = [
    { id: 'lot_401_ingenieria', status: 'AVAILABLE' },
    { id: 'lot_453_ciencias', status: 'FULL' }
] as const;

const REQUIRED_TTL_SECONDS = 86400;

async function main(): Promise<void> {
    const client = new MongoClient(
        process.env.MONGO_URI ?? 'mongodb://mongodb:27017/bike_guardian',
        { serverSelectionTimeoutMS: 5000 }
    );

    try {
        await client.connect();
        const db = client.db();
        console.log(`[verify-parking] Base de datos: ${db.databaseName}`);

        // Verificar existencia sin crear colecciones.
        const collections = await db.listCollections({}, { nameOnly: true }).toArray();
        for (const name of [
            'bicycle_parking_lots', 'processed_telemetry_messages', 'telemetry_raw'
        ]) {
            assert.ok(collections.some(c => c.name === name), `Falta colección ${name}`);
            console.log(`OK: existe ${name}`);
        }

        // Contrato 3: índices únicos globales, no compuestos ni parciales.
        const lots = db.collection<Document & { _id: string }>('bicycle_parking_lots');
        const lotIndexes = await lots.indexes();
        console.log('Índices de bicycle_parking_lots:', JSON.stringify(lotIndexes, null, 2));
        for (const [name, field] of [
            ['uniq_assignedNodeId', 'assignedNodeId'],
            ['uniq_name', 'name']
        ] as const) {
            const index = lotIndexes.find(i => i.name === name);
            assert.ok(
                index && index.unique === true && Object.keys(index.key).length === 1 &&
                index.key[field] === 1 && !index.sparse && !index.partialFilterExpression,
                `Falta índice único global ${name} sobre ${field}`
            );
            console.log(`OK: índice único ${name}`);
        }

        // Comprobar los IDs semilla, no solo contar documentos cualesquiera.
        for (const seed of EXPECTED_SEEDS) {
            const lot = await lots.findOne({ _id: seed.id });
            assert.ok(lot, `Falta lote semilla ${seed.id}`);
            assert.equal(lot.availabilityStatus, seed.status, `Estado incorrecto: ${seed.id}`);
            assert.ok(typeof lot.name === 'string' && lot.name.trim(), `name inválido: ${seed.id}`);
            assert.ok(typeof lot.assignedNodeId === 'string' && lot.assignedNodeId.trim(),
                `assignedNodeId inválido: ${seed.id}`);
            assert.ok(Number.isInteger(lot.maxCapacity) && lot.maxCapacity > 0,
                `maxCapacity inválido: ${seed.id}`);
            assert.ok(Number.isInteger(lot.currentOccupied) && lot.currentOccupied >= 0,
                `currentOccupied inválido: ${seed.id}`);
            assert.ok(lot.location && typeof lot.location.buildingCode === 'string' &&
                lot.location.buildingCode.trim() && Number.isFinite(lot.location.latitude) &&
                Number.isFinite(lot.location.longitude), `location inválida: ${seed.id}`);
            assert.ok(lot.lastUpdatedAt instanceof Date &&
                Number.isFinite(lot.lastUpdatedAt.getTime()), `lastUpdatedAt inválido: ${seed.id}`);
            assert.ok(!Object.hasOwn(lot, 'availableSpots'),
                `availableSpots no debe persistirse: ${seed.id}`);
            assert.ok(seed.status === 'AVAILABLE'
                    ? lot.currentOccupied < lot.maxCapacity
                    : lot.currentOccupied >= lot.maxCapacity,
                `Ocupación incompatible con ${seed.status}: ${seed.id}`);
            console.log(`OK: seed ${seed.id} — ${lot.availabilityStatus} ` +
                `(${lot.currentOccupied}/${lot.maxCapacity} ocupados)`);
        }
        console.log('OK: ambos lotes semilla cumplen el Contrato 3');

        // Contrato 4: TTL global de 24 h sobre claimedAt.
        const messageIndexes = await db.collection('processed_telemetry_messages').indexes();
        console.log('Índices de processed_telemetry_messages:', JSON.stringify(messageIndexes, null, 2));
        assert.ok(messageIndexes.some(i =>
            Object.keys(i.key).length === 1 && i.key.claimedAt === 1 &&
            i.expireAfterSeconds === REQUIRED_TTL_SECONDS && !i.partialFilterExpression && !i.sparse
        ), 'Falta índice TTL global sobre claimedAt con expireAfterSeconds = 86400');
        console.log('OK: TTL claimedAt = 86400 segundos (24 h)');
        console.log('[verify-parking] Todas las comprobaciones OK');
    } finally {
        await client.close();
    }
}

main().catch((error: unknown) => {
    console.error('[verify-parking] VERIFICACIÓN FALLIDA:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
});

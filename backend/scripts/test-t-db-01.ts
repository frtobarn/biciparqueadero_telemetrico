import assert from 'node:assert/strict';
import { MongoClient } from 'mongodb';
import { parkingLotMapper, type ParkingLotDocument } from '../src/infrastructure/repositories/MongoBicycleParkingLotRepository.ts';

// Solo lectura: no crea colecciones, no modifica índices ni datos semilla.
async function main(): Promise<void> {
  const client = new MongoClient(process.env.MONGO_URI ?? 'mongodb://mongodb:27017/bike_guardian', { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db();
    const names = await db.listCollections({}, { nameOnly: true }).toArray();
    for (const name of ['bicycle_parking_lots', 'processed_telemetry_messages']) {
      assert.ok(names.some(c => c.name === name), `Falta colección ${name}`);
      console.log(`OK: existe ${name}`);
    }
    const lots = db.collection<ParkingLotDocument>('bicycle_parking_lots');
    const lotIndexes = await lots.indexes();
    assert.ok(lotIndexes.some(i => i.unique === true && Object.keys(i.key).length === 1 && i.key.assignedNodeId === 1 && !i.sparse && !i.partialFilterExpression), 'Falta índice único global sobre assignedNodeId');
    console.log('OK: índice único assignedNodeId');
    const messageIndexes = await db.collection('processed_telemetry_messages').indexes();
    assert.ok(messageIndexes.some(i => Object.keys(i.key).length === 1 && i.key.claimedAt === 1 && i.expireAfterSeconds === 86400 && !i.partialFilterExpression), 'Falta TTL global de 86400 sobre claimedAt');
    console.log('OK: TTL claimedAt = 86400');
    const seeds = await lots.find({ _id: { $not: /^lot_test_/ } }).toArray();
    assert.ok(seeds.length >= 2, 'Se requieren al menos dos parqueaderos no temporales');
    assert.equal(new Set(seeds.map(s => s.name)).size, seeds.length, 'Nombres de parqueaderos duplicados');
    for (const doc of seeds) {
      parkingLotMapper.toDomain(doc);
      assert.ok(!Object.hasOwn(doc, 'availableSpots'), `availableSpots no debe persistirse: ${doc._id}`);
    }
    console.log(`OK: ${seeds.length} parqueaderos con estructura compatible`);
    console.log('T-DB-01: VERIFICACIÓN SUPERADA (origen seed por confirmar con init-mongo.js)');
  } finally {
    await client.close();
  }
}
main().catch(error => { console.error('T-DB-01: PRUEBA FALLIDA', error); process.exitCode = 1; });

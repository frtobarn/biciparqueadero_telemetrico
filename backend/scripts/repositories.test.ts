/**
-------EJECUTAR PRUEBAS DE INTEGRACIÓN-------
 En powershell copiar todo y pegar

$tests = @(
"typecheck",
"test:db:unit",
"test:db:01",
"test:db:02",
"test:db:03"
)

foreach ($test in $tests) {
Write-Host "`nEjecutando $test" -ForegroundColor Cyan

docker compose exec -T backend npm run $test

if ($LASTEXITCODE -ne 0) {
Write-Host "PRUEBA FALLIDA: $test" -ForegroundColor Red
break
}

Write-Host "PRUEBA SUPERADA: $test" -ForegroundColor Green
}

 **/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import type { Collection } from 'mongodb';
import { MongoTelemetryMessageRepository, type ProcessedTelemetryMessage } from '../src/infrastructure/repositories/MongoTelemetryMessageRepository.ts';
import { MongoBicycleParkingLotRepository, parkingLotMapper, type ParkingLotDocument } from '../src/infrastructure/repositories/MongoBicycleParkingLotRepository.ts';
import { BicycleParkingLot } from '../src/core/domain/bicycle-parking-lot.ts';

// Dobles de colección SOLO en pruebas unitarias: no sustituyen la prueba real Mongo.
test('claim: inserción, duplicados, concurrencia simulada y fechas', async () => {
  const docs = new Map<string, ProcessedTelemetryMessage>();
  const collection = { async insertOne(doc: ProcessedTelemetryMessage) {
    if (docs.has(doc._id)) throw Object.assign(new Error('duplicate'), { code: 11000 });
    docs.set(doc._id, doc);
  } } as unknown as Collection<ProcessedTelemetryMessage>;
  const repo = new MongoTelemetryMessageRepository(collection);
  const id = randomUUID();
  const receivedAt = new Date();
  assert.equal(await repo.claim(id, receivedAt), true);
  assert.equal(await repo.claim(id, receivedAt), false);
  assert.equal(docs.get(id)?.receivedAt, receivedAt);
  assert.ok(docs.get(id)?.claimedAt instanceof Date);
  const id2 = randomUUID();
  assert.deepEqual((await Promise.all([repo.claim(id2, receivedAt), repo.claim(id2, receivedAt)])).sort(), [false, true]);
  await assert.rejects(repo.claim('', receivedAt));
  await assert.rejects(repo.claim(id, new Date(NaN)));
});

test('claim: los fallos distintos de 11000 se propagan', async () => {
  const failure = Object.assign(new Error('fallo de escritura'), { code: 121 });
  const repo = new MongoTelemetryMessageRepository({ async insertOne() { throw failure; } } as unknown as Collection<ProcessedTelemetryMessage>);
  await assert.rejects(repo.claim(randomUUID(), new Date()), err => err === failure);
});

const seed: ParkingLotDocument = {
  _id: 'lot_test', name: 'Test', assignedNodeId: 'node_test',
  location: { buildingCode: 'TEST', latitude: 4.63, longitude: -74.08 },
  maxCapacity: 25, currentOccupied: 10, availabilityStatus: 'AVAILABLE', lastUpdatedAt: new Date()
};

test('parking: mapeo real, consultas, upsert y exclusión DISABLED', async () => {
  const docs = new Map<string, ParkingLotDocument>();
  const collection = {
    async findOne(filter: { _id?: string; assignedNodeId?: string }) {
      return [...docs.values()].find(doc => filter._id !== undefined ? doc._id === filter._id : doc.assignedNodeId === filter.assignedNodeId) ?? null;
    },
    find(filter: { availabilityStatus: { $ne: string } }) {
      assert.deepEqual(filter, { availabilityStatus: { $ne: 'DISABLED' } });
      return { async toArray() { return [...docs.values()].filter(doc => doc.availabilityStatus !== filter.availabilityStatus.$ne); } };
    },
    async replaceOne(filter: { _id: string }, doc: ParkingLotDocument, options: { upsert: boolean }) {
      assert.equal(filter._id, doc._id);
      assert.equal(options.upsert, true);
      docs.set(doc._id, doc);
    }
  } as unknown as Collection<ParkingLotDocument>;
  const repo = new MongoBicycleParkingLotRepository(collection);
  assert.deepEqual(await repo.findAllActiveLots(), []);
  assert.equal(await repo.findById('missing'), null);
  assert.equal(await repo.findByNodeId('missing'), null);
  const lot = parkingLotMapper.toDomain(seed);
  assert.ok(lot instanceof BicycleParkingLot);
  assert.equal(lot.getAvailableSpots(), 15);
  await repo.save(lot);
  assert.deepEqual(docs.get(seed._id), seed);
  assert.equal((await repo.findByNodeId(seed.assignedNodeId))?.lotId, seed._id);
  assert.equal((await repo.findById(seed._id))?.lotId, seed._id);
  lot.currentOccupied = 30;
  lot.availabilityStatus = 'FULL';
  await repo.save(lot);
  assert.equal(docs.size, 1);
  assert.equal((await repo.findById(seed._id))?.getAvailableSpots(), 0);
  assert.equal((await repo.findById(seed._id))?.isFull(), true);
  assert.equal(await repo.findAllActiveLots().then(lots => lots.length), 1);
  lot.availabilityStatus = 'READ_ERROR';
  await repo.save(lot);
  assert.equal((await repo.findAllActiveLots()).length, 1);
  lot.availabilityStatus = 'DISABLED';
  await repo.save(lot);
  assert.deepEqual(await repo.findAllActiveLots(), []);
  assert.ok(!Object.hasOwn(docs.get(seed._id)!, 'availableSpots'));
});

test('walking skeleton: delega claim y borrar señales conserva idempotencia', async () => {
  const { createTelemetrySignalRepository } = await import('../src/infrastructure/repositories/telemetry-signal-repository.ts');
  const { createTelemetryIngestionService } = await import('../src/core/use-cases/telemetry-ingestion-service.ts');
  const processed = new Map<string, ProcessedTelemetryMessage>();
  const signals: unknown[] = [];
  const db = {
    collection(name: string) {
      if (name === 'processed_telemetry_messages') return {
        async insertOne(doc: ProcessedTelemetryMessage) {
          if (processed.has(doc._id)) throw Object.assign(new Error('duplicate'), { code: 11000 });
          processed.set(doc._id, doc);
        }
      };
      assert.equal(name, 'telemetry_raw');
      return {
        async insertOne(doc: unknown) { signals.push(doc); },
        async deleteMany() { const deletedCount = signals.length; signals.length = 0; return { deletedCount }; }
      };
    }
  } as unknown as import('mongodb').Db;
  const service = createTelemetryIngestionService(createTelemetrySignalRepository(db));
  const observation = { messageId: randomUUID(), nodeId: 'node_test', schemaVersion: 1, status: 'HEALTHY', uptimeSeconds: null, observedAt: new Date() };
  assert.equal((await service.accept(observation)).result, 'ACCEPTED');
  assert.equal((await service.accept(observation)).result, 'DUPLICATE');
  assert.equal(signals.length, 1);
  assert.equal((await service.clearSignals()).deleted, 1);
  assert.equal(processed.size, 1);
  assert.equal((await service.accept(observation)).result, 'DUPLICATE');
});

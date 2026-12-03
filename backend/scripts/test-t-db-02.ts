import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';
import { MongoTelemetryMessageRepository, type ProcessedTelemetryMessage } from '../src/infrastructure/repositories/MongoTelemetryMessageRepository.ts';

async function main(): Promise<void> {
  const client = new MongoClient(process.env.MONGO_URI ?? 'mongodb://mongodb:27017/bike_guardian', { serverSelectionTimeoutMS: 5000 });
  const ids = [randomUUID(), randomUUID()];
  const [id, concurrentId] = ids;
  try {
    await client.connect();
    const collection = client.db().collection<ProcessedTelemetryMessage>('processed_telemetry_messages');
    const repository = new MongoTelemetryMessageRepository(collection);
    try {
      const receivedAt = new Date();
      assert.equal(await repository.claim(id, receivedAt), true);
      console.log('OK: primer claim devuelve true');
      assert.equal(await repository.claim(id, new Date()), false);
      console.log('OK: mensaje duplicado devuelve false');
      const results = await Promise.all([
        repository.claim(concurrentId, new Date()),
        repository.claim(concurrentId, new Date())
      ]);
      assert.deepEqual(results.sort(), [false, true]);
      console.log('OK: solo un claim concurrente tiene éxito');
      const doc = await collection.findOne({ _id: id });
      assert.ok(doc);
      assert.equal(doc.receivedAt.getTime(), receivedAt.getTime());
      assert.ok(doc.claimedAt instanceof Date);
      assert.equal(await collection.countDocuments({ _id: { $in: ids } }), 2);
      console.log('OK: fechas BSON y exactamente dos documentos');
      console.log('T-DB-02: PRUEBAS SUPERADAS');
    } finally {
      await collection.deleteMany({ _id: { $in: ids } });
    }
  } finally {
    await client.close();
  }
}
main().catch(error => { console.error('T-DB-02: PRUEBA FALLIDA', error); process.exitCode = 1; });

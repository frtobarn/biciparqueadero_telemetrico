
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';

import { MongoTelemetryMessageRepository } from
        '../src/infrastructure/repositories/MongoTelemetryMessageRepository.js';


async function main() {
    const client = new MongoClient(
        process.env.MONGO_URI ??
        'mongodb://mongodb:27017/bike_guardian'
    );

    try {
        await client.connect();

        const collection = client
            .db('bike_guardian')
            .collection<{
                _id: string;
                receivedAt: Date;
                claimedAt: Date;
            }>('processed_telemetry_messages');

        const repository =
            new MongoTelemetryMessageRepository(collection);

        // Prueba 1: primera recepción
        const id = randomUUID();

        const first = await repository.claim(id, new Date());
        assert.equal(first, true);
        console.log('OK: primer claim devuelve true');

        // Prueba 2: mensaje duplicado
        const second = await repository.claim(id, new Date());
        assert.equal(second, false);
        console.log('OK: mensaje duplicado devuelve false');

        // Prueba 3: concurrencia
        const concurrentId = randomUUID();

        const results = await Promise.all([
            repository.claim(concurrentId, new Date()),
            repository.claim(concurrentId, new Date())
        ]);

        assert.equal(results.filter(Boolean).length, 1);
        console.log('OK: solo un claim concurrente tiene éxito');

        console.log('T-DB-02: PRUEBAS SUPERADAS');

    } finally {
        await client.close();
    }
}

main().catch(error => {
    console.error('T-DB-02: PRUEBA FALLIDA', error);
    process.exitCode = 1;
});

/**
 * Si existen errores con imports y process
 Ejecutar en PowerShell
 cd backend
 npm install --save-dev @types/node
 npm install --save-dev typescript

 * Ejecutar Pruebas
 docker compose exec -T backend npx tsx scripts/test-t-db-02.ts

 Salida esperada:
 OK: primer claim devuelve true
 OK: mensaje duplicado devuelve false
 OK: solo un claim concurrente tiene éxito
 T-DB-02: PRUEBAS SUPERADAS
 **/

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';

import {
    MongoBicycleParkingLotRepository,
    type ParkingLotDocument,
    type ParkingLotMapper
} from '../src/infrastructure/repositories/MongoBicycleParkingLotRepository.js';

// Doble de prueba: permite comprobar MongoDB mientras
// T-BCK-01 entrega la clase BicycleParkingLot.
// No debe usarse como mapeador de producción.
const testMapper: ParkingLotMapper = {
    toDomain: doc =>
        doc as unknown as ReturnType<ParkingLotMapper['toDomain']>,

    toDocument: lot =>
        lot as unknown as ParkingLotDocument
};

async function main(): Promise<void> {
    const client = new MongoClient(
        process.env.MONGO_URI ??
        'mongodb://mongodb:27017/bike_guardian'
    );
    let connected = false;

    const uuid = randomUUID();
    const lotId = `lot_test_${uuid}`;
    const nodeId = `node_test_${uuid}`;

    try {
        await client.connect();
        connected=true;

        const collection = client
            .db('bike_guardian')
            .collection<ParkingLotDocument>('bicycle_parking_lots');

        const repository =
            new MongoBicycleParkingLotRepository(
                collection,
                testMapper
            );

        const initialDoc: ParkingLotDocument = {
            _id: lotId,
            name: `Parqueadero Test ${uuid}`,
            assignedNodeId: nodeId,
            location: {
                buildingCode: 'TEST',
                latitude: 4.63,
                longitude: -74.08
            },
            maxCapacity: 25,
            currentOccupied: 10,
            availabilityStatus: 'AVAILABLE',
            lastUpdatedAt: new Date()
        };

        // 1. Insertar parqueadero mediante save().
        await repository.save(testMapper.toDomain(initialDoc));

        assert.equal(
            await collection.countDocuments({ _id: lotId }),
            1
        );
        console.log('OK: save inserta un parqueadero');

        // 2. Buscar parqueadero por nodeId.
        const byNode = await repository.findByNodeId(nodeId);

        assert.ok(byNode);
        assert.equal(
            testMapper.toDocument(byNode)._id,
            lotId
        );
        console.log('OK: findByNodeId');

        // 3. Buscar parqueadero por lotId.
        const byId = await repository.findById(lotId);

        assert.ok(byId);
        assert.equal(
            testMapper.toDocument(byId).assignedNodeId,
            nodeId
        );
        console.log('OK: findById');

        // 4. Actualizar ocupación mediante save().
        const updatedDoc: ParkingLotDocument = {
            ...testMapper.toDocument(byId),
            currentOccupied: 18,
            lastUpdatedAt: new Date()
        };

        await repository.save(testMapper.toDomain(updatedDoc));

        const updated = await repository.findById(lotId);

        assert.ok(updated);
        assert.equal(
            testMapper.toDocument(updated).currentOccupied,
            18
        );

        assert.equal(
            await collection.countDocuments({ _id: lotId }),
            1
        );
        console.log('OK: save actualiza sin duplicar');

        // 5. Verificar que se incluye en lotes activos.
        const active = await repository.findAllActiveLots();

        assert.ok(
            active.some(
                lot => testMapper.toDocument(lot)._id === lotId
            )
        );
        console.log('OK: findAllActiveLots incluye AVAILABLE');

        // 6. Cambiar estado a DISABLED.
        await repository.save(
            testMapper.toDomain({
                ...updatedDoc,
                availabilityStatus: 'DISABLED'
            })
        );

        const activeAfterDisable =
            await repository.findAllActiveLots();

        assert.ok(
            !activeAfterDisable.some(
                lot => testMapper.toDocument(lot)._id === lotId
            )
        );
        console.log('OK: findAllActiveLots excluye DISABLED');

        // 7. Consultar un ID inexistente.
        const missing = await repository.findById(
            `missing_${uuid}`
        );

        assert.equal(missing, null);
        console.log('OK: parqueadero inexistente devuelve null');

        console.log('T-DB-03: PRUEBAS SUPERADAS');

    } finally {
        try {
            if (connected) {
                await client.db('bike_guardian')
                    .collection<ParkingLotDocument>('bicycle_parking_lots')
                    .deleteOne({ _id: lotId });
                console.log('OK:Parqueadero de prueba eliminado')
            }
        } finally {
            await client.close();
        }
    }
}

main().catch(error => {
    console.error('T-DB-03: PRUEBA FALLIDA', error);
    process.exitCode = 1;
});
/**
Ejecutar en PS

docker compose ps

docker compose exec -T backend npx tsx scripts/test-t-db-03.ts

 Si hay error ejecutar docker compose up -d --build backend
 */
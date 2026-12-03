
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';

import {
    MongoBicycleParkingLotRepository,
    type ParkingLotDocument,
    parkingLotMapper
} from '../src/infrastructure/repositories/MongoBicycleParkingLotRepository.ts';

async function main(): Promise<void> {
    const client = new MongoClient(
        process.env.MONGO_URI ??
        'mongodb://mongodb:27017/bike_guardian',
        { serverSelectionTimeoutMS: 5000 }
    );
    let connected = false;

    const uuid = randomUUID();
    const lotId = `lot_test_${uuid}`;
    const nodeId = `node_test_${uuid}`;

    try {
        await client.connect();
        connected=true;

        const collection = client
            .db()
            .collection<ParkingLotDocument>('bicycle_parking_lots');

        const repository =
            new MongoBicycleParkingLotRepository(
                collection
            );

        // El DoD exige consultar un parqueadero existente, no solo uno creado por la prueba.
        const seedNodeId = process.env.TEST_SEED_NODE_ID;
        const seed = await collection.findOne(seedNodeId
            ? { assignedNodeId: seedNodeId }
            : { _id: { $not: /^lot_test_/ } });
        assert.ok(seed, 'No se encontró parqueadero semilla; ejecutar T-DB-01');
        const seedLot = await repository.findByNodeId(seed.assignedNodeId);
        assert.ok(seedLot);
        assert.equal(seedLot.lotId, seed._id);
        console.log('OK: findByNodeId devuelve parqueadero existente');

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
        await repository.save(parkingLotMapper.toDomain(initialDoc));

        assert.equal(
            await collection.countDocuments({ _id: lotId }),
            1
        );
        console.log('OK: save inserta un parqueadero');

        // 2. Buscar parqueadero por nodeId.
        const byNode = await repository.findByNodeId(nodeId);

        assert.ok(byNode);
        assert.equal(
            parkingLotMapper.toDocument(byNode)._id,
            lotId
        );
        console.log('OK: findByNodeId');

        // 3. Buscar parqueadero por lotId.
        const byId = await repository.findById(lotId);

        assert.ok(byId);
        assert.equal(
            parkingLotMapper.toDocument(byId).assignedNodeId,
            nodeId
        );
        console.log('OK: findById');

        // 4. Actualizar ocupación mediante save().
        const updatedDoc: ParkingLotDocument = {
            ...parkingLotMapper.toDocument(byId),
            currentOccupied: 18,
            lastUpdatedAt: new Date()
        };

        await repository.save(parkingLotMapper.toDomain(updatedDoc));

        const updated = await repository.findById(lotId);

        assert.ok(updated);
        assert.equal(
            parkingLotMapper.toDocument(updated).currentOccupied,
            18
        );

        assert.equal(
            await collection.countDocuments({ _id: lotId }),
            1
        );
        assert.equal(updated.getAvailableSpots(), 7);
        const raw = await collection.findOne({ _id: lotId });
        assert.ok(raw && !Object.hasOwn(raw, 'availableSpots'));
        assert.ok(raw.lastUpdatedAt instanceof Date);
        console.log('OK: save actualiza sin duplicar ni persistir availableSpots');

        // 5. Verificar que se incluye en lotes activos.
        const active = await repository.findAllActiveLots();

        assert.ok(
            active.some(
                lot => parkingLotMapper.toDocument(lot)._id === lotId
            )
        );
        console.log('OK: findAllActiveLots incluye AVAILABLE');

        // 6. Cambiar estado a DISABLED.
        await repository.save(
            parkingLotMapper.toDomain({
                ...updatedDoc,
                availabilityStatus: 'DISABLED'
            })
        );

        const activeAfterDisable =
            await repository.findAllActiveLots();

        assert.ok(
            !activeAfterDisable.some(
                lot => parkingLotMapper.toDocument(lot)._id === lotId
            )
        );
        console.log('OK: findAllActiveLots excluye DISABLED');

        // 7. Consultar un ID inexistente.
        const missing = await repository.findById(
            `missing_${uuid}`
        );

        assert.equal(missing, null);
        assert.equal(await repository.findByNodeId(`missing_${uuid}`), null);
        console.log('OK: parqueadero inexistente devuelve null');

        console.log('T-DB-03: PRUEBAS SUPERADAS');

    } finally {
        try {
            if (connected) {
                await client.db()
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

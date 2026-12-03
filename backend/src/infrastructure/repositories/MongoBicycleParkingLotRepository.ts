// T-DB-03 — adaptador MongoDB del Contrato 03.

import type { Collection } from 'mongodb';

import { BicycleParkingLot, type ParkingLotStatus } from
        '../../core/domain/bicycle-parking-lot.ts';

import type { BicycleParkingLotRepository } from
        '../../core/ports/bicycle-parking-lot-repository.ts';

export type { ParkingLotStatus };

export interface ParkingLotDocument {
    _id: string;
    name: string;
    assignedNodeId: string;
    location: {
        buildingCode: string;
        latitude: number;
        longitude: number;
    };
    maxCapacity: number;
    currentOccupied: number;
    availabilityStatus: ParkingLotStatus;
    lastUpdatedAt: Date;
}

export interface ParkingLotMapper {
    toDomain(doc: ParkingLotDocument): BicycleParkingLot;
    toDocument(lot: BicycleParkingLot): ParkingLotDocument;
}

// Mapeo explícito: _id de MongoDB <-> lotId del dominio. No usa casts.
export const parkingLotMapper: ParkingLotMapper = {
    toDomain(doc) {
        return new BicycleParkingLot({
            lotId: doc._id,
            name: doc.name,
            assignedNodeId: doc.assignedNodeId,
            location: doc.location,
            maxCapacity: doc.maxCapacity,
            currentOccupied: doc.currentOccupied,
            availabilityStatus: doc.availabilityStatus,
            lastUpdatedAt: doc.lastUpdatedAt
        });
    },
    toDocument(lot) {
        return {
            _id: lot.lotId,
            name: lot.name,
            assignedNodeId: lot.assignedNodeId,
            location: { ...lot.location },
            maxCapacity: lot.maxCapacity,
            currentOccupied: lot.currentOccupied,
            availabilityStatus: lot.availabilityStatus,
            lastUpdatedAt: new Date(lot.lastUpdatedAt)
        };
    }
};

export class MongoBicycleParkingLotRepository
    implements BicycleParkingLotRepository {

    constructor(
        private readonly collection: Collection<ParkingLotDocument>,
        private readonly mapper: ParkingLotMapper = parkingLotMapper
    ) {}

    async findByNodeId(
        nodeId: string
    ): Promise<BicycleParkingLot | null> {

        if (!nodeId?.trim()) {
            throw new Error('nodeId es obligatorio');
        }

        const doc = await this.collection.findOne({
            assignedNodeId: nodeId
        });

        return doc === null
            ? null
            : this.mapper.toDomain(doc);
    }

    async findById(
        lotId: string
    ): Promise<BicycleParkingLot | null> {

        if (!lotId?.trim()) {
            throw new Error('lotId es obligatorio');
        }

        const doc = await this.collection.findOne({
            _id: lotId
        });

        return doc === null
            ? null
            : this.mapper.toDomain(doc);
    }

    async findAllActiveLots(): Promise<BicycleParkingLot[]> {

        const docs = await this.collection
            .find({
                availabilityStatus: { $ne: 'DISABLED' }
            })
            .toArray();

        return docs.map(doc => this.mapper.toDomain(doc));
    }

    async save(lot: BicycleParkingLot): Promise<void> {

        const source = this.mapper.toDocument(lot);

        if (!source._id?.trim()) {
            throw new Error('El parqueadero debe tener lotId');
        }

        // Persistir solo los campos definidos en el Contrato 03.
        const doc: ParkingLotDocument = {
            _id: source._id,
            name: source.name,
            assignedNodeId: source.assignedNodeId,
            location: {
                buildingCode: source.location.buildingCode,
                latitude: source.location.latitude,
                longitude: source.location.longitude
            },
            maxCapacity: source.maxCapacity,
            currentOccupied: source.currentOccupied,
            availabilityStatus: source.availabilityStatus,
            lastUpdatedAt: source.lastUpdatedAt
        };

        await this.collection.replaceOne(
            { _id: doc._id },
            doc,
            { upsert: true }
        );
    }
}

//T-DB-003 Archivo temporal necesario para validación

import type { Collection } from 'mongodb';

import type { BicycleParkingLot } from
        '../../core/domain/bicycle-parking-lot.js';

import type { BicycleParkingLotRepository } from
        '../../core/ports/bicycle-parking-lot-repository.js';

export type ParkingLotStatus =
    | 'AVAILABLE'
    | 'FULL'
    | 'READ_ERROR'
    | 'DISABLED';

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

export class MongoBicycleParkingLotRepository
    implements BicycleParkingLotRepository {

    constructor(
        private readonly collection: Collection<ParkingLotDocument>,
        private readonly mapper: ParkingLotMapper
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

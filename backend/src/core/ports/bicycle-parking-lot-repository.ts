
import type { BicycleParkingLot } from
        '../domain/bicycle-parking-lot.js';

export interface BicycleParkingLotRepository {
    findByNodeId(
        nodeId: string
): Promise<BicycleParkingLot | null>;

    findById(
        lotId: string
): Promise<BicycleParkingLot | null>;

    findAllActiveLots(): Promise<BicycleParkingLot[]>;

    save(lot: BicycleParkingLot): Promise<void>;
}

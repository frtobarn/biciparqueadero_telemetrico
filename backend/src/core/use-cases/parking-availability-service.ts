import type { BicycleParkingLotRepository } from '../ports/bicycle-parking-lot-repository.ts';
import type { ParkingOccupancyPort } from '../ports/parking-occupancy-port.ts';
import type { ObservationOutcome } from '../domain/observation-outcome.ts';

export class ParkingAvailabilityService implements ParkingOccupancyPort {
  constructor(
    private readonly parkingLotRepository: BicycleParkingLotRepository
  ) {}

  async updateFromObservation(outcome: ObservationOutcome): Promise<void> {
    const lot = await this.parkingLotRepository.findByNodeId(outcome.nodeId);
    if (lot === null) {
      console.warn(
        `[PARKING] No hay lote asignado al nodo ${outcome.nodeId}; ` +
        `se ignora el mensaje ${outcome.messageId}`
      );
      return;
    }

    if (outcome.kind === 'OCCUPANCY_COUNT') {
      lot.applyOccupancy(outcome.occupiedCount, outcome.observedAt);
    } else {
      lot.markNodeFault(outcome.observedAt);
    }

    await this.parkingLotRepository.save(lot);
  }
}

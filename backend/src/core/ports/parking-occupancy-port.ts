import type { ObservationOutcome } from '../domain/observation-outcome.ts';

export interface ParkingOccupancyPort {
  updateFromObservation(outcome: ObservationOutcome): Promise<void>;
}

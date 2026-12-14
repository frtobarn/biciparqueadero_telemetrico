import type { FastifyInstance } from 'fastify';
import type { BicycleParkingLotRepository } from '../../../core/ports/bicycle-parking-lot-repository.ts';
import { parkingLotsResponseSchema } from '../schemas/parking-schemas.ts';

interface ParkingRoutesDeps {
  parkingLotRepository: BicycleParkingLotRepository;
}

export async function registerParkingRoutes(
  app: FastifyInstance,
  { parkingLotRepository }: ParkingRoutesDeps
): Promise<void> {
  app.get('/api/v1/parking-lots', {
    schema: {
      response: {
        200: parkingLotsResponseSchema,
      },
    },
  }, async () => {
    const lots = await parkingLotRepository.findAllActiveLots();
    return {
      count: lots.length,
      lots: lots.map(lot => ({
        lotId: lot.lotId,
        name: lot.name,
        maxCapacity: lot.maxCapacity,
        availableSpots: lot.getAvailableSpots(),
        availabilityStatus: lot.availabilityStatus,
        location: {
          latitude: lot.location.latitude,
          longitude: lot.location.longitude,
        },
        lastUpdatedAt: lot.lastUpdatedAt.toISOString(),
      })),
    };
  });
}

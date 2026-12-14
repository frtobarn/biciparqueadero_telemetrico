export interface ParkingLotView {
  lotId: string;
  name: string;
  maxCapacity: number;
  availableSpots: number;
  availabilityStatus: 'AVAILABLE' | 'FULL' | 'READ_ERROR' | 'DISABLED';
  location: {
    latitude: number;
    longitude: number;
  };
  lastUpdatedAt: string;
}

export interface AvailabilityMapView {
  count: number;
  lots: ParkingLotView[];
}

export class ParkingAvailabilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParkingAvailabilityError';
  }
}

const mockAvailability: AvailabilityMapView = {
  count: 3,
  lots: [
    {
      lotId: 'lot_401_ingenieria',
      name: 'Biciparqueadero Edificio 401 - Ingenieria',
      maxCapacity: 50,
      availableSpots: 12,
      availabilityStatus: 'AVAILABLE',
      location: { latitude: 4.63712, longitude: -74.08285 },
      lastUpdatedAt: '2026-12-13T18:15:30.000Z',
    },
    {
      lotId: 'lot_453_ciencias',
      name: 'Biciparqueadero Edificio 453 - Ciencias',
      maxCapacity: 30,
      availableSpots: 0,
      availabilityStatus: 'FULL',
      location: { latitude: 4.63801, longitude: -74.08410 },
      lastUpdatedAt: '2026-12-13T18:14:10.000Z',
    },
    {
      lotId: 'lot_503_artes',
      name: 'Biciparqueadero Edificio 503 - Artes',
      maxCapacity: 20,
      availableSpots: 4,
      availabilityStatus: 'READ_ERROR',
      location: { latitude: 4.63920, longitude: -74.08530 },
      lastUpdatedAt: '2026-12-13T18:10:00.000Z',
    },
  ],
};

function isAvailabilityStatus(value: unknown): value is ParkingLotView['availabilityStatus'] {
  return value === 'AVAILABLE'
    || value === 'FULL'
    || value === 'READ_ERROR'
    || value === 'DISABLED';
}

function isParkingLotView(value: unknown): value is ParkingLotView {
  if (typeof value !== 'object' || value === null) return false;
  const lot = value as Record<string, unknown>;
  if (typeof lot.location !== 'object' || lot.location === null) return false;
  const location = lot.location as Record<string, unknown>;

  return typeof lot.lotId === 'string'
    && typeof lot.name === 'string'
    && typeof lot.maxCapacity === 'number'
    && typeof lot.availableSpots === 'number'
    && isAvailabilityStatus(lot.availabilityStatus)
    && typeof location.latitude === 'number'
    && typeof location.longitude === 'number'
    && typeof lot.lastUpdatedAt === 'string';
}

function isAvailabilityMapView(value: unknown): value is AvailabilityMapView {
  if (typeof value !== 'object' || value === null) return false;
  const view = value as Record<string, unknown>;
  return typeof view.count === 'number'
    && Array.isArray(view.lots)
    && view.lots.every(isParkingLotView);
}

export async function fetchParkingLots(): Promise<AvailabilityMapView> {
  const viteEnv = (import.meta as ImportMeta & { env?: { VITE_USE_MOCK?: string } }).env;
  if (viteEnv?.VITE_USE_MOCK === 'true') {
    await Promise.resolve();
    return mockAvailability;
  }

  let response: Response;
  try {
    response = await fetch('/api/v1/parking-lots', {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new ParkingAvailabilityError('No fue posible contactar el servicio de disponibilidad.');
  }

  if (!response.ok) {
    throw new ParkingAvailabilityError(`Error al consultar cupos (HTTP ${response.status}).`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ParkingAvailabilityError('La respuesta de disponibilidad no es JSON valido.');
  }

  if (!isAvailabilityMapView(body)) {
    throw new ParkingAvailabilityError('La respuesta de disponibilidad tiene un formato invalido.');
  }

  return body;
}

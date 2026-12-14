// Implementación de dominio provisional para integrar T-DB-03 con T-BCK-01.
// El owner de core debe validar la API de construcción y los métodos de negocio.
export type ParkingLotStatus = 'AVAILABLE' | 'FULL' | 'READ_ERROR' | 'DISABLED';

export interface ParkingLotLocation {
  buildingCode: string;
  latitude: number;
  longitude: number;
}

export interface BicycleParkingLotState {
  lotId: string;
  name: string;
  assignedNodeId: string;
  location: ParkingLotLocation;
  maxCapacity: number;
  currentOccupied: number;
  availabilityStatus: ParkingLotStatus;
  lastUpdatedAt: Date;
}

export class BicycleParkingLot implements BicycleParkingLotState {
  readonly lotId: string;
  readonly name: string;
  readonly assignedNodeId: string;
  readonly location: ParkingLotLocation;
  readonly maxCapacity: number;
  currentOccupied: number;
  availabilityStatus: ParkingLotStatus;
  lastUpdatedAt: Date;

  constructor(state: BicycleParkingLotState) {
    if (![state.lotId, state.name, state.assignedNodeId, state.location.buildingCode]
      .every(value => typeof value === 'string' && value.trim().length > 0)) {
      throw new Error('Identificadores y nombre del parqueadero obligatorios');
    }
    if (!Number.isInteger(state.maxCapacity) || state.maxCapacity <= 0 ||
        !Number.isInteger(state.currentOccupied) || state.currentOccupied < 0) {
      throw new Error('Capacidad u ocupación inválida');
    }
    if (!Number.isFinite(state.location.latitude) || !Number.isFinite(state.location.longitude)) {
      throw new Error('Coordenadas inválidas');
    }
    if (!['AVAILABLE', 'FULL', 'READ_ERROR', 'DISABLED'].includes(state.availabilityStatus)) {
      throw new Error('Estado de disponibilidad inválido');
    }
    if (!(state.lastUpdatedAt instanceof Date) || !Number.isFinite(state.lastUpdatedAt.getTime())) {
      throw new Error('lastUpdatedAt inválido');
    }
    this.lotId = state.lotId;
    this.name = state.name;
    this.assignedNodeId = state.assignedNodeId;
    this.location = { ...state.location };
    this.maxCapacity = state.maxCapacity;
    this.currentOccupied = state.currentOccupied;
    this.availabilityStatus = state.availabilityStatus;
    this.lastUpdatedAt = new Date(state.lastUpdatedAt);
  }

  getAvailableSpots(): number {
    return Math.max(0, this.maxCapacity - this.currentOccupied);
  }

  isFull(): boolean {
    return this.currentOccupied >= this.maxCapacity;
  }

  applyOccupancy(occupiedCount: number, observedAt: Date): void {
    if (!Number.isSafeInteger(occupiedCount) || occupiedCount < 0) {
      throw new Error('Ocupación inválida');
    }
    if (!(observedAt instanceof Date) || !Number.isFinite(observedAt.getTime())) {
      throw new Error('observedAt inválido');
    }

    this.currentOccupied = occupiedCount;
    this.availabilityStatus = this.isFull() ? 'FULL' : 'AVAILABLE';
    this.lastUpdatedAt = new Date(observedAt);
  }

  markNodeFault(observedAt: Date): void {
    if (!(observedAt instanceof Date) || !Number.isFinite(observedAt.getTime())) {
      throw new Error('observedAt inválido');
    }

    this.availabilityStatus = 'READ_ERROR';
    // Keep lastUpdatedAt as the last successful occupancy observation.
  }
}

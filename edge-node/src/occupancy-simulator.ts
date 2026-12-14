import {
  buildTelemetryPayload,
  type NodeTelemetryPayload
} from './payload-builder';

export interface OccupancySimulatorOptions {
  nodeId: string;
  maxCapacity: number;
}

export interface OccupancySimulator {
  nextObservation(): NodeTelemetryPayload;
}

export function createOccupancySimulator(
    options: OccupancySimulatorOptions
): OccupancySimulator {
  if (!Number.isSafeInteger(options.maxCapacity) || options.maxCapacity < 1) {
    throw new RangeError('maxCapacity must be a positive integer');
  }

  let observationIndex = 0;
  let normalOccupiedCount = 0;
  let lastPayload: NodeTelemetryPayload | undefined;

  function createPayload(
      occupiedCount: number,
      cameraHealthy: boolean
  ): NodeTelemetryPayload {
    const payload = buildTelemetryPayload({
      nodeId: options.nodeId,
      occupiedCount,
      cameraHealthy
    });
    lastPayload = payload;
    return payload;
  }

  return {
    nextObservation(): NodeTelemetryPayload {
      const scenario = observationIndex % 4;
      observationIndex += 1;

      switch (scenario) {
        case 0:
          normalOccupiedCount =
            (normalOccupiedCount + 1) % options.maxCapacity;
          return createPayload(normalOccupiedCount, true);
        case 1:
          return createPayload(options.maxCapacity, true);
        case 2:
          if (lastPayload === undefined) {
            throw new Error('Cannot duplicate an observation before one exists');
          }
          return lastPayload;
        case 3:
          return createPayload(normalOccupiedCount, false);
        default:
          throw new Error(`Unknown occupancy scenario: ${scenario}`);
      }
    }
  };
}

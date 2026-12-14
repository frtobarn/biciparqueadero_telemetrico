import { randomUUID } from 'node:crypto';

export interface NodeTelemetryPayload {
  schemaVersion: 1;
  nodeId: string;
  messageId: string;
  timestamp: string;
  occupiedCount: number;
  cameraHealthy: boolean;
}

export interface BuildTelemetryPayloadInput {
  nodeId: string;
  occupiedCount: number;
  cameraHealthy: boolean;
}

export function buildTelemetryPayload(
    input: BuildTelemetryPayloadInput
): NodeTelemetryPayload {
  if (input.nodeId.trim().length === 0) {
    throw new Error('nodeId must not be empty');
  }

  if (!Number.isSafeInteger(input.occupiedCount) || input.occupiedCount < 0) {
    throw new RangeError('occupiedCount must be a non-negative integer');
  }

  if (typeof input.cameraHealthy !== 'boolean') {
    throw new TypeError('cameraHealthy must be a boolean');
  }

  return {
    schemaVersion: 1,
    nodeId: input.nodeId,
    messageId: randomUUID(),
    timestamp: new Date().toISOString(),
    occupiedCount: input.occupiedCount,
    cameraHealthy: input.cameraHealthy
  };
}

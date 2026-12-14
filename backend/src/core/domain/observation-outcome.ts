export interface ObservationOutcomeBase {
  messageId: string;
  nodeId: string;
  observedAt: Date;
}

export interface OccupancyCountOutcome extends ObservationOutcomeBase {
  kind: 'OCCUPANCY_COUNT';
  occupiedCount: number;
}

export interface ReaderFaultOutcome extends ObservationOutcomeBase {
  kind: 'READER_FAULT';
  errorCode: string;
}

export type ObservationOutcome =
  | OccupancyCountOutcome
  | ReaderFaultOutcome;

//T-DB-02

import type { Collection } from 'mongodb';
import type { TelemetryMessageRepository } from
        '../../core/ports/telemetry-message-repository.ts';

export interface ProcessedTelemetryMessage {
    _id: string;
    receivedAt: Date;
    claimedAt: Date;
}

export class MongoTelemetryMessageRepository
    implements TelemetryMessageRepository {

    constructor(
        private readonly collection: Collection<ProcessedTelemetryMessage>
    ) {}

    async claim(
        messageId: string,
        receivedAt: Date
    ): Promise<boolean> {
        if (typeof messageId !== 'string' || !messageId.trim()) {
            throw new Error('messageId no puede estar vacío');
        }

        if (
            !(receivedAt instanceof Date) ||
            Number.isNaN(receivedAt.getTime())
        ) {
            throw new Error('receivedAt debe ser una fecha válida');
        }

        try {
            await this.collection.insertOne({
                _id: messageId,
                receivedAt,
                claimedAt: new Date()
            });

            return true;
        } catch (error: unknown) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                error.code === 11000
            ) {
                return false;
            }

            throw error;
        }
    }
}

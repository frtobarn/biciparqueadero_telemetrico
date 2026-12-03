//T-DB-02 Archivo temporal y modificable, necesario para tarea
export interface TelemetryMessageRepository {
    /**
     * Reclama atómicamente un messageId.
     * true: mensaje nuevo, debe procesarse.
     * false: mensaje duplicado, debe ignorarse.
     */
    claim(messageId: string,receivedAt: Date): Promise<boolean>;
}

// T-DB-02 — firma del Contrato 04; no modificar unilateralmente.
export interface TelemetryMessageRepository {
    /**
     * Reclama atómicamente un messageId.
     * true: mensaje nuevo, debe procesarse.
     * false: mensaje duplicado, debe ignorarse.
     */
    claim(messageId: string,receivedAt: Date): Promise<boolean>;
}

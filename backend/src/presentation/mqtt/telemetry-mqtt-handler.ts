// Handler MQTT: suscriptor del tópico de telemetría (ADR-0003).
// Traduce el payload JSON del edge a una observación y la pasa al caso de uso.
// El contrato de payload sigue ADR-0003 (schemaVersion, nodeId, messageId, health).

import mqtt, { type MqttClient } from 'mqtt';
import type { FastifyBaseLogger } from 'fastify';
import type { TelemetryIngestionService } from '../../core/use-cases/telemetry-ingestion-service.ts';

// Contrato del payload publicado por el nodo de borde (subconjunto de ADR-0003).
interface NodeTelemetryPayload {
  schemaVersion?: number;
  nodeId?: string;
  messageId?: string;
  timestamp?: string;
  health?: {
    status?: string;
    uptimeSeconds?: number;
  };
}

interface TelemetrySubscriberOptions {
  brokerUrl: string;
  topic: string;
  ingestionService: TelemetryIngestionService;
  logger: FastifyBaseLogger;
}

export function startTelemetrySubscriber({
  brokerUrl,
  topic,
  ingestionService,
  logger,
}: TelemetrySubscriberOptions): MqttClient {
  const client = mqtt.connect(brokerUrl, {
    reconnectPeriod: 2000, // reintentos: tolera que el broker arranque después
    clientId: `bikeguardian-backend-${Math.random().toString(16).slice(2, 8)}`,
  });

  client.on('connect', () => {
    logger.info(`[MQTT] Conectado a ${brokerUrl}`);
    client.subscribe(topic, { qos: 1 }, (err) => {
      if (err) logger.error(`[MQTT] Error al suscribirse a ${topic}: ${err.message}`);
      else logger.info(`[MQTT] Suscrito a ${topic} (QoS 1)`);
    });
  });

  client.on('reconnect', () => logger.warn('[MQTT] Reintentando conexión...'));
  client.on('error', (err: Error) => logger.error(`[MQTT] Error: ${err.message}`));

  client.on('message', async (receivedTopic: string, raw: Buffer) => {
    let payload: NodeTelemetryPayload;
    try {
      payload = JSON.parse(raw.toString()) as NodeTelemetryPayload;
    } catch {
      logger.warn(`[MQTT] Payload no es JSON válido en ${receivedTopic}`);
      return;
    }

    // Validación mínima del contrato (el diseño usa esquemas JSON de Fastify;
    // para el esqueleto basta comprobar los campos de idempotencia e identidad).
    if (!payload.messageId || !payload.nodeId) {
      logger.warn('[MQTT] Payload sin messageId/nodeId, se ignora');
      return;
    }

    const observation = {
      messageId: payload.messageId,
      nodeId: payload.nodeId,
      schemaVersion: payload.schemaVersion ?? 1,
      status: payload.health?.status ?? 'HEALTHY',
      uptimeSeconds: payload.health?.uptimeSeconds ?? null,
      observedAt: payload.timestamp ? new Date(payload.timestamp) : new Date(),
    };

    try {
      const summary = await ingestionService.accept(observation);
      logger.info(`[MQTT] ${observation.nodeId} ${summary.result} (${summary.messageId})`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error(`[MQTT] Error al procesar mensaje: ${message}`);
    }
  });

  return client;
}

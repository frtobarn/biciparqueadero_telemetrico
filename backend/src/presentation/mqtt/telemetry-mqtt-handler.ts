// Handler MQTT: suscriptor del tópico de telemetría de ocupación (Contrato 1).

import mqtt, { type MqttClient } from 'mqtt';
import type { FastifyBaseLogger } from 'fastify';
import type { TelemetryIngestionService } from '../../core/use-cases/telemetry-ingestion-service.ts';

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
    let payload: unknown;
    try {
      payload = JSON.parse(raw.toString()) as unknown;
    } catch {
      logger.warn(`[MQTT] Payload no es JSON válido en ${receivedTopic}`);
      return;
    }

    const topicMatch =
      /^bikeguardian\/v1\/nodes\/([^/]+)\/telemetry$/.exec(receivedTopic);
    if (topicMatch === null) {
      logger.warn(`[MQTT] Tópico de telemetría inválido: ${receivedTopic}`);
      return;
    }

    try {
      const summary = await ingestionService.ingest(payload, topicMatch[1]);
      logger.info(
        `[MQTT] ${summary.result}` +
        (summary.messageId ? ` (${summary.messageId})` : '')
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error(`[MQTT] Error al procesar mensaje: ${message}`);
    }
  });

  return client;
}

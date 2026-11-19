// Handler MQTT: suscriptor del tópico de telemetría (ADR-0003).
// Traduce el payload JSON del edge a una observación y la pasa al caso de uso.
// El contrato de payload sigue ADR-0003 (schemaVersion, nodeId, messageId, health).

import mqtt from 'mqtt';

export function startTelemetrySubscriber({ brokerUrl, topic, ingestionService, logger }) {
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
  client.on('error', (err) => logger.error(`[MQTT] Error: ${err.message}`));

  client.on('message', async (receivedTopic, raw) => {
    let payload;
    try {
      payload = JSON.parse(raw.toString());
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
      uptimeSeconds: payload.health?.uptimeSeconds,
      observedAt: payload.timestamp ? new Date(payload.timestamp) : new Date(),
    };

    try {
      const summary = await ingestionService.accept(observation);
      logger.info(`[MQTT] ${observation.nodeId} ${summary.result} (${summary.messageId})`);
    } catch (err) {
      logger.error(`[MQTT] Error al procesar mensaje: ${err.message}`);
    }
  });

  return client;
}

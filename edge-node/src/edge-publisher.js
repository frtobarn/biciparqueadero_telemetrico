// Simulador del Nodo de Borde (Raspberry Pi) para el Walking Skeleton.
// Publica periódicamente una señal de salud por MQTT (QoS 1) siguiendo el
// contrato de ADR-0003 y el tópico de ADR-0010:
//   bikeguardian/v1/nodes/{nodeId}/telemetry
//
// En la demo real, este mismo payload lo publica la RPi a través del túnel SSH.

import { randomUUID } from 'node:crypto';
import mqtt from 'mqtt';

const BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://mosquitto:1883';
const NODE_ID = process.env.NODE_ID || 'node_ing_401';
const INTERVAL_MS = Number(process.env.PUBLISH_INTERVAL_MS || 5000);
const TOPIC = `bikeguardian/v1/nodes/${NODE_ID}/telemetry`;

const startedAt = Date.now();

const client = mqtt.connect(BROKER_URL, {
  reconnectPeriod: 2000,
  clientId: `edge-sim-${NODE_ID}-${Math.random().toString(16).slice(2, 8)}`,
});

client.on('connect', () => {
  console.log(`[edge-sim] Conectado a ${BROKER_URL}, publicando en ${TOPIC} cada ${INTERVAL_MS}ms`);
  publish();
  setInterval(publish, INTERVAL_MS);
});

client.on('reconnect', () => console.log('[edge-sim] Reintentando conexión al broker...'));
client.on('error', (err) => console.error(`[edge-sim] Error MQTT: ${err.message}`));

function publish() {
  const payload = {
    schemaVersion: 1,
    nodeId: NODE_ID,
    timestamp: new Date().toISOString(),
    messageId: randomUUID(),
    health: {
      status: 'HEALTHY',
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    },
  };

  client.publish(TOPIC, JSON.stringify(payload), { qos: 1 }, (err) => {
    if (err) console.error(`[edge-sim] Error al publicar: ${err.message}`);
    else console.log(`[edge-sim] Publicada señal ${payload.messageId}`);
  });
}

const stop = () => { client.end(true); process.exit(0); };
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

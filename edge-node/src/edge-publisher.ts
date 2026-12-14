// Simulador del Nodo de Borde (Raspberry Pi) para el Walking Skeleton.
// Publica periódicamente ocupación por MQTT (QoS 1) siguiendo el contrato:
//   bikeguardian/v1/nodes/{nodeId}/telemetry
//
// En la demo real, este mismo payload lo publica la RPi a través del túnel SSH.
import mqtt, { type MqttClient } from 'mqtt';
import { createOccupancySimulator } from './occupancy-simulator';

const BROKER_URL =
    process.env.MQTT_BROKER_URL || 'mqtt://mosquitto:1883';

const NODE_ID =
    process.env.NODE_ID || 'node_ing_401';

const MAX_CAPACITY_BY_NODE_ID: Readonly<Record<string, number>> = {
  node_ing_401: 50,
  node_ciencias_453: 30
};

const defaultMaxCapacity = MAX_CAPACITY_BY_NODE_ID[NODE_ID];

if (defaultMaxCapacity === undefined) {
  throw new Error(`NODE_ID is not assigned to a seeded parking lot: ${NODE_ID}`);
}

const MAX_CAPACITY = Number(
    process.env.MAX_CAPACITY || defaultMaxCapacity
);

const INTERVAL_MS =
    Number(process.env.PUBLISH_INTERVAL_MS || 5000);

const TOPIC =
    `bikeguardian/v1/nodes/${NODE_ID}/telemetry`;

const occupancySimulator = createOccupancySimulator({
  nodeId: NODE_ID,
  maxCapacity: MAX_CAPACITY
});

const client: MqttClient = mqtt.connect(BROKER_URL, {
  reconnectPeriod: 2000,
  clientId:
      `edge-sim-${NODE_ID}-${Math.random().toString(16).slice(2, 8)}`
});

client.on('connect', () => {
  console.log(
      `[edge-sim] Conectado a ${BROKER_URL}, ` +
      `publicando en ${TOPIC} cada ${INTERVAL_MS}ms`
  );

  publish();
  setInterval(publish, INTERVAL_MS);
});

client.on('reconnect', () => {
  console.log('[edge-sim] Reintentando conexión al broker...');
});

client.on('error', (err: Error) => {
  console.error(`[edge-sim] Error MQTT: ${err.message}`);
});

function publish(): void {
  const payload = occupancySimulator.nextObservation();

  client.publish(
      TOPIC,
      JSON.stringify(payload),
      { qos: 1 },
      (err) => {
        if (err) {
          console.error(
              `[edge-sim] Error al publicar: ${err.message}`
          );
        } else {
          console.log(
              `[edge-sim] Publicada ocupación ${payload.occupiedCount}/` +
              `${MAX_CAPACITY} (cameraHealthy=${payload.cameraHealthy}) ` +
              `${payload.messageId}`
          );
        }
      }
  );
}

function stop(): void {
  client.end(true);
  process.exit(0);
}

process.on('SIGTERM', stop);
process.on('SIGINT', stop);


/**
Antes de:
 1. Iniciar docker
 2. Reconstruir Simulador: docker compose up -d --build edge-node
 3. Verificar publicaciones de MQTT: docker compose logs --tail=12 edge-node
    Salida esperada:
[edge-sim] Publicada ocupación 1/50 (cameraHealthy=true) <uuid>
[edge-sim] Publicada ocupación 50/50 (cameraHealthy=true) <uuid>
[edge-sim] Publicada ocupación 50/50 (cameraHealthy=true) <mismo-uuid>
[edge-sim] Publicada ocupación 1/50 (cameraHealthy=false) <uuid>
 4. Validar Typescript dentro del contenedor: docker compose exec -T edge-node npm run typecheck
Salida esperada:  > bike-guardian-edge-sim@0.1.0 typecheck
                  > tsc --noEmit
 5. Verificar cupos: curl http://localhost:6000/api/v1/parking-lots
 **/

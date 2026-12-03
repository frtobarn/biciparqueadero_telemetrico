// Lectura y validación mínima de variables de entorno (ADR-0010: UPPER_SNAKE_CASE).

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Variable de entorno obligatoria ausente: ${name}`);
  }
  return value;
}

export interface Env {
  API_PORT: number;
  MONGO_URI: string;
  MQTT_BROKER_URL: string;
  TELEMETRY_TOPIC: string;
}

export const env: Env = {
  API_PORT: Number(required('API_PORT', '3000')),
  MONGO_URI: required('MONGO_URI', 'mongodb://mongodb:27017/bike_guardian'),
  MQTT_BROKER_URL: required('MQTT_BROKER_URL', 'mqtt://mosquitto:1883'),
  // Patrón de suscripción: todos los nodos (+ es comodín de un nivel en MQTT).
  TELEMETRY_TOPIC: required('TELEMETRY_TOPIC', 'bikeguardian/v1/nodes/+/telemetry'),
};

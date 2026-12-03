// Composition root del backend (ADR-0003): conecta Mongo, arma el repositorio,
// el caso de uso, las rutas HTTP y el suscriptor MQTT, y abre el puerto.

import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyMongodb from '@fastify/mongodb';

import { env } from './config/env.ts';
import { createTelemetrySignalRepository } from './infrastructure/repositories/telemetry-signal-repository.ts';
import { createTelemetryIngestionService } from './core/use-cases/telemetry-ingestion-service.ts';
import { registerTelemetryRoutes } from './presentation/http/routes/telemetry-routes.ts';
import { startTelemetrySubscriber } from './presentation/mqtt/telemetry-mqtt-handler.ts';

async function main(): Promise<void> {
  const app = Fastify({ logger: true });

  await app.register(fastifyCors, { origin: true });
  await app.register(fastifyMongodb, { forceClose: true, url: env.MONGO_URI });

  // Capa 3 (infraestructura) -> Capa 2 (caso de uso) -> Capa 1 (presentación).
  const repository = createTelemetrySignalRepository(app.mongo.db!);
  const ingestionService = createTelemetryIngestionService(repository);

  await registerTelemetryRoutes(app, { ingestionService });

  // Suscriptor MQTT: ingesta de telemetría desde el broker (edge/RPi).
  const mqttClient = startTelemetrySubscriber({
    brokerUrl: env.MQTT_BROKER_URL,
    topic: env.TELEMETRY_TOPIC,
    ingestionService,
    logger: app.log,
  });

  const closeGracefully = async (): Promise<void> => {
    app.log.info('Cerrando backend...');
    try { mqttClient.end(true); } catch { /* noop */ }
    await app.close();
    process.exit(0);
  };
  process.on('SIGTERM', closeGracefully);
  process.on('SIGINT', closeGracefully);

  await app.listen({ host: '0.0.0.0', port: env.API_PORT });
  app.log.info(`API escuchando en http://0.0.0.0:${env.API_PORT}/api/v1`);
}

main().catch((err) => {
  console.error('Fallo al iniciar el backend:', err);
  process.exit(1);
});

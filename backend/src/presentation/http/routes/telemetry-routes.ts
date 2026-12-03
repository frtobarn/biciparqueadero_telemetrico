// Rutas HTTP (capa de presentación). Delgadas: validan/serializan con esquemas
// JSON de Fastify y delegan en el caso de uso. Sin lógica de negocio ni acceso a BD.

import type { FastifyInstance } from 'fastify';
import type { TelemetryIngestionService } from '../../../core/use-cases/telemetry-ingestion-service.ts';

interface TelemetryRoutesDeps {
  ingestionService: TelemetryIngestionService;
}

export async function registerTelemetryRoutes(
  app: FastifyInstance,
  { ingestionService }: TelemetryRoutesDeps,
): Promise<void> {
  // Estado de la API y de la base de datos (lo usan el healthcheck y el panel de la UI).
  app.get('/api/v1/health', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            database: { type: 'string' },
            time: { type: 'string' },
          },
        },
      },
    },
  }, async () => {
    let database = 'down';
    try {
      await app.mongo.db!.command({ ping: 1 });
      database = 'up';
    } catch {
      database = 'down';
    }
    return { status: 'ok', database, time: new Date().toISOString() };
  });

  // Últimas señales persistidas (lo que demuestra el flujo edge -> MQTT -> DB -> UI).
  app.get<{ Querystring: { limit?: number } }>('/api/v1/signals', {
    schema: {
      querystring: {
        type: 'object',
        properties: { limit: { type: 'integer', minimum: 1, maximum: 100 } },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            count: { type: 'integer' },
            signals: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  messageId: { type: 'string' },
                  nodeId: { type: 'string' },
                  schemaVersion: { type: 'integer' },
                  status: { type: 'string' },
                  uptimeSeconds: { type: ['integer', 'null'] },
                  observedAt: { type: 'string' },
                  receivedAt: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  }, async (request) => {
    const limit = request.query.limit ?? 20;
    const signals = await ingestionService.listRecentSignals(limit);
    return { count: signals.length, signals };
  });

  // Escribir una señal manual desde la PWA (demuestra escritura en la DB).
  app.post<{ Body: { note?: string } }>('/api/v1/signals', {
    schema: {
      body: {
        type: 'object',
        properties: {
          note: { type: 'string', maxLength: 120 },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            result: { type: 'string' },
            messageId: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const summary = await ingestionService.createManualSignal({ note: request.body?.note });
    reply.code(201);
    return summary;
  });

  // Borrar todas las señales (para ver cómo se vuelven a llenar en vivo).
  app.delete('/api/v1/signals', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            result: { type: 'string' },
            deleted: { type: 'integer' },
          },
        },
      },
    },
  }, async () => {
    return ingestionService.clearSignals();
  });
}

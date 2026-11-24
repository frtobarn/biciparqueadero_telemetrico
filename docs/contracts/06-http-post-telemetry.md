# Contrato 6 — HTTP `POST /api/v1/telemetry` (fallback del edge)

| | |
|---|---|
| **Capas que conecta** | `edge-node` (publicador, modo fallback) ↔ `API` (servidor) |
| **Ubicación ruta** | `backend/src/presentation/http/routes/telemetry-routes.ts` |
| **Esquema Fastify** | `backend/src/presentation/http/schemas/telemetry-schemas.ts` |
| **Owner backend** | Mateo `@mattsar` |
| **Owner edge** | Rosario `@Riam14` |
| **Revisores** | David (backend) / Sebastián (edge) |

> **No modificable unilateralmente.** Es el **espejo HTTP** del Contrato 1 (payload MQTT). Ambos
> deben evolucionar juntos: el cuerpo de este POST es idéntico al payload MQTT para que el edge
> pueda caer a HTTP cuando el broker no esté disponible (`ADR-0003`).

---

## Propósito

Ruta de **respaldo** para que la Raspberry Pi entregue telemetría por HTTP cuando MQTT falle
(desconexión prolongada del broker). Reutiliza el **mismo** `TelemetryIngestionService` que el
handler MQTT (misma lógica de ingesta, distinto adaptador de entrada).

## Petición

```
POST /api/v1/telemetry
Content-Type: application/json
```

Cuerpo = payload del Contrato 1 (campos del incremento):

```json
{
  "schemaVersion": 1,
  "nodeId": "node_ing_401",
  "messageId": "123e4567-e89b-12d3-a456-426614174000",
  "timestamp": "2026-11-24T08:15:30.000Z",
  "occupiedCount": 38,
  "cameraHealthy": true
}
```

| Campo | Tipo | Restricciones (iguales al Contrato 1) |
|---|---|---|
| `schemaVersion` | `int` | Obligatorio, `= 1`. |
| `nodeId` | `string` | Obligatorio, no vacío. |
| `messageId` | `string` (UUID) | Obligatorio, único. |
| `timestamp` | `string` ISO 8601 | Obligatorio. |
| `occupiedCount` | `int` | Obligatorio, `>= 0`. |
| `cameraHealthy` | `bool` | Obligatorio. |

## Respuestas

| Código | Cuerpo | Cuándo |
|---|---|---|
| `202 Accepted` | `{ "result": "ACCEPTED", "messageId": "..." }` | `messageId` nuevo, esquema válido; se procesó y recalculó cupos. |
| `200 OK` | `{ "result": "DUPLICATE", "messageId": "..." }` | `messageId` ya reclamado (reentrega); no se reaplicó efecto. |
| `409 Conflict` | `{ "result": "REJECTED", "reason": "schema_mismatch", "detail": "..." }` | `schemaVersion` no soportada o conflicto de contrato. |
| `400 Bad Request` | error de validación de Fastify | Falta un campo obligatorio o tipo inválido. |

### Correspondencia con `IngestionResult`

| `IngestionResult` | HTTP |
|---|---|
| `ACCEPTED` | `202` |
| `DUPLICATE` | `200` |
| `REJECTED` (esquema) | `409` |

## Casos verificables

1. POST válido nuevo ⇒ `202 ACCEPTED`; `GET /parking-lots` refleja el nuevo `availableSpots`.
2. POST repetido con el mismo `messageId` ⇒ `200 DUPLICATE`; cupos sin cambio.
3. POST con `schemaVersion: 99` ⇒ `409 REJECTED`.
4. POST sin `occupiedCount` ⇒ `400`.

## Nota de alcance

Este endpoint es el fallback; el camino principal del incremento sigue siendo MQTT (Contrato 1).
Mantenerlo asegura resiliencia ante intermitencia de red (`RNF-ORG-003`).

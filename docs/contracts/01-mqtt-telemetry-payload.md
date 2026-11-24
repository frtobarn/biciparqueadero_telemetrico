# Contrato 1 — Payload de telemetría MQTT v1

| | |
|---|---|
| **Capas que conecta** | `edge-node` (publicador) ↔ `TELEMETRY` (`TelemetryIngestionService`, suscriptor) |
| **Transporte** | MQTT, QoS 1 (`ADR-0003`) |
| **Tópico** | `bikeguardian/v1/nodes/{nodeId}/telemetry` |
| **Owner publicador** | Rosario `@Riam14` (edge) |
| **Owner consumidor** | Mateo `@mattsar` (TELEMETRY) |

> **No modificable unilateralmente.** Cualquier cambio en el esquema, el tópico o el significado de
> un campo requiere acuerdo explícito entre el owner del edge y el owner de TELEMETRY, y se refleja
> incrementando `schemaVersion`.

---

## Tópico

```
bikeguardian/v1/nodes/{nodeId}/telemetry
```

- `{nodeId}`: identificador del nodo de borde que publica (p. ej. `node_ing_401`). Debe coincidir
  con el `nodeId` del cuerpo del mensaje y con el `assignedNodeId` de un `bicycle_parking_lots`.
- El backend se suscribe con comodín de un nivel: `bikeguardian/v1/nodes/+/telemetry`.

## Entrada (payload JSON publicado por el edge)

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

### Campos del incremento REQ-USR-002 (obligatorios)

| Campo | Tipo | Significado | Restricciones |
|---|---|---|---|
| `schemaVersion` | `int` | Versión del contrato de telemetría. | Obligatorio. Para este incremento `= 1`. |
| `nodeId` | `string` | Identidad del nodo de borde (1:1 con un biciparqueadero vía `assignedNodeId`). | Obligatorio, no vacío. Debe coincidir con el `{nodeId}` del tópico. |
| `messageId` | `string` (UUID v4) | Identificador único del mensaje para idempotencia frente a reentregas QoS 1. | Obligatorio, único por evento. Formato UUID. |
| `timestamp` | `string` (ISO 8601 UTC) | Marca de tiempo de la observación en el borde. | Obligatorio. Se mapea a `observedAt` en el dominio. |
| `occupiedCount` | `int` | Número de bicicletas detectadas por visión local en la zona. | Obligatorio, `>= 0`. Calculado en el nodo; **la imagen nunca sale del borde** (`ADR-0001`, `RNF-ORG-001`). |
| `cameraHealthy` | `bool` | Salud del sensor/cámara del nodo. | Obligatorio. `false` ⇒ el backend marca el parqueadero en `READ_ERROR` (Escenario 6 / E1). |

### Campos de Fase 2 (diferido — NO usar en este incremento)

Reservados para el monitoreo de presencia (`REQ-USR-003`/`004`). Se documentan para que el
esquema no cambie de forma incompatible al implementarlos:

| Campo | Tipo | Fase |
|---|---|---|
| `tagHash` | `string` (SHA-256) | 2 — lectura RFID por sesión |
| `readerHealthy` | `bool` | 2 — salud del lector RFID |
| `detected` | `bool` | 2 — presencia de la etiqueta monitoreada |
| `errorCode` | `string` | 2 — código de fallo técnico del lector |

## Mapeo al dominio (lo que produce TELEMETRY)

El `TelemetryIngestionService` transforma el payload en un `ObservationOutcome` tipado:

- `cameraHealthy == true` ⇒ `OccupancyCountOutcome(messageId, nodeId, occupiedCount, observedAt)`.
- `cameraHealthy == false` ⇒ `ReaderFaultOutcome(messageId, nodeId, errorCode, observedAt)`
  (para cupos, `errorCode` puede ser `"CAMERA_FAULT"`).

## Salida esperada (resultado del procesamiento)

El servicio responde con un `IngestionResult`:

| Valor | Cuándo | Efecto |
|---|---|---|
| `ACCEPTED` | `messageId` nuevo y esquema válido. | Se procesa y actualiza la ocupación del parqueadero. |
| `DUPLICATE` | `messageId` ya reclamado (reentrega QoS 1). | No se reaplica efecto (`BR-04`). |
| `REJECTED` | Esquema inválido o campos obligatorios ausentes. | Se descarta sin efecto; se registra en log. |

## Casos verificables (del Diagrama de Secuencia 1.2)

1. Payload válido con `cameraHealthy=true` ⇒ `ACCEPTED`, recalcula cupos.
2. Mismo `messageId` reenviado ⇒ `DUPLICATE`, sin cambios en el conteo.
3. `cameraHealthy=false` ⇒ parqueadero pasa a `READ_ERROR`, conserva `lastUpdatedAt`.
4. Falta `occupiedCount` o `messageId` ⇒ `REJECTED`.

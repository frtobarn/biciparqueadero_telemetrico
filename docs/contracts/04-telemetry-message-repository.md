# Contrato 4 — Puerto `TelemetryMessageRepository`

| | |
|---|---|
| **Capas que conecta** | `TELEMETRY` (`TelemetryIngestionService`, llamador) ↔ `infrastructure` (`MongoTelemetryMessageRepository`, implementador) |
| **Ubicación puerto** | `backend/src/core/ports/telemetry-message-repository.ts` |
| **Implementado por** | `backend/src/infrastructure/repositories/MongoTelemetryMessageRepository.ts` |
| **Colección** | `processed_telemetry_messages` |
| **Owner** | David `@D1010A1011` (infrastructure) |
| **Revisor** | Fabián `@frtobarn` |

> **No modificable unilateralmente.** Define la garantía de idempotencia del sistema frente a
> reentregas MQTT QoS 1 (`ADR-0003`, `BR-04`). Cambiarla afecta a toda la ingesta.

---

## Interfaz (TypeScript)

```ts
// core/ports/telemetry-message-repository.ts
export interface TelemetryMessageRepository {
  /**
   * Reclama atómicamente un messageId. Devuelve true si es la primera vez (procesar),
   * false si ya estaba reclamado (duplicado QoS 1 -> ignorar efecto).
   */
  claim(messageId: string, receivedAt: Date): Promise<boolean>;
}
```

## Operación: `claim(messageId, receivedAt)`

### Entrada

| Parámetro | Tipo | Significado | Restricciones |
|---|---|---|---|
| `messageId` | `string` (UUID) | Identificador único del mensaje de telemetría. | Obligatorio, no vacío. Es el `_id` en la colección. |
| `receivedAt` | `Date` | Instante en que el backend recibió el mensaje. | Obligatorio. Se usa para el TTL. |

### Salida

| Valor | Significado |
|---|---|
| `true` | `messageId` nuevo: la inserción tuvo éxito ⇒ **procesar** la observación. |
| `false` | `messageId` ya existía (error de clave duplicada `11000`) ⇒ **ignorar** (duplicado). |

### Comportamiento (implementación Mongo)

```
insertOne({ _id: messageId, receivedAt, claimedAt: new Date() })
  éxito            -> return true
  error code 11000 -> return false   // clave duplicada: ya reclamado
  otro error       -> throw          // propagar fallo real de persistencia
```

Es una operación **atómica**: el índice único sobre `_id` garantiza que dos entregas concurrentes
del mismo `messageId` no puedan ambas devolver `true`.

## Documento persistido (`processed_telemetry_messages`)

```json
{
  "_id": "123e4567-e89b-12d3-a456-426614174000",
  "nodeId": "node_ing_401",
  "schemaVersion": 1,
  "observedAt": "2026-11-24T08:15:30.000Z",
  "claimedAt": "2026-11-24T08:15:31.000Z"
}
```

| Campo | Tipo | Restricciones |
|---|---|---|
| `_id` (`messageId`) | `string` | Único primario (clave de idempotencia). |
| `nodeId` | `string` | Obligatorio. |
| `claimedAt` | `date` | Obligatorio. |

## Índice requerido (tarea de `init-mongo.js`, owner David)

- **TTL** sobre `claimedAt` con expiración a **24 h** (`expireAfterSeconds: 86400`) para acotar el
  tamaño de la colección sin perder la garantía dentro de la ventana de reentrega MQTT.

## Casos verificables

1. Primer `claim` de un `messageId` ⇒ `true`.
2. Segundo `claim` del mismo `messageId` ⇒ `false` (no reaplica efecto).
3. Dos `claim` concurrentes del mismo id ⇒ exactamente uno `true`, el otro `false`.

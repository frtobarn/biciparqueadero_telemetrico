# Contrato 2 — Puerto `ParkingOccupancyPort`

| | |
|---|---|
| **Capas que conecta** | `TELEMETRY` (`TelemetryIngestionService`, llamador) ↔ `PARKING` (`ParkingAvailabilityService`, implementador) |
| **Ubicación** | `backend/src/core/ports/parking-occupancy-port.ts` |
| **Implementado por** | `ParkingAvailabilityService` (`backend/src/core/use-cases/parking-availability-service.ts`) |
| **Owner** | Mateo `@mattsar` (core) |
| **Revisor** | David `@D1010A1011` |

> **No modificable unilateralmente.** La firma de este puerto es un contrato entre el caso de uso de
> ingesta y el servicio de parqueaderos. Cambiarla requiere acuerdo de ambos y recompilación de
> llamador e implementador (TypeScript lo exige, `ADR-0010`).

---

## Interfaz (TypeScript)

```ts
// core/ports/parking-occupancy-port.ts
import { ObservationOutcome } from '../domain/observation-outcome';

export interface ParkingOccupancyPort {
  /**
   * Actualiza la ocupación del biciparqueadero asociado al nodo de la observación.
   * Recalcula cupos disponibles = max(0, maxCapacity - currentOccupied) y el estado del lote.
   * No retorna valor: el resultado es la mutación persistida del BicycleParkingLot.
   */
  updateFromObservation(outcome: ObservationOutcome): Promise<void>;
}
```

## Operación: `updateFromObservation(outcome)`

### Entrada

| Parámetro | Tipo | Significado | Restricciones |
|---|---|---|---|
| `outcome` | `ObservationOutcome` | Observación ya validada y deduplicada por TELEMETRY. | Debe ser una subclase concreta (`OccupancyCountOutcome` o `ReaderFaultOutcome`). `nodeId` no vacío. |

Subtipos relevantes para este incremento (del Entregable 1):

- `OccupancyCountOutcome`: aporta `occupiedCount: int (>=0)`, `nodeId`, `observedAt`.
- `ReaderFaultOutcome`: aporta `errorCode: string`, `nodeId`, `observedAt`.

### Comportamiento esperado (según Diagrama 1.2, Parte A)

1. Buscar el `BicycleParkingLot` por `findByNodeId(outcome.nodeId)`.
2. Si no existe lote para ese `nodeId` ⇒ no-op registrado en log (observación huérfana), sin excepción.
3. Si `OccupancyCountOutcome`:
   - `lot.applyOccupancy(occupiedCount, observedAt)`.
   - Si `occupiedCount >= maxCapacity` ⇒ `availableSpots = 0`, `availabilityStatus = FULL` (`BR-02`).
   - Si `occupiedCount < maxCapacity` ⇒ `availableSpots = maxCapacity - occupiedCount`, `availabilityStatus = AVAILABLE` (`BR-01`).
4. Si `ReaderFaultOutcome`:
   - `lot.markNodeFault(observedAt)` ⇒ `availabilityStatus = READ_ERROR`, conserva el último `currentOccupied` conocido.
5. `save(lot)` y actualizar `lastUpdatedAt = observedAt`.

### Salida

`Promise<void>`. No devuelve datos; el efecto observable es el documento `bicycle_parking_lots`
actualizado (lo consulta el Contrato 5).

### Errores

- **No lanza** excepción por lote inexistente (se ignora con log).
- Propaga errores de persistencia del repositorio (Contrato 3) hacia el llamador.

## Invariantes (del dominio `BicycleParkingLot`)

- `getAvailableSpots() === Math.max(0, maxCapacity - currentOccupied)`.
- `currentOccupied >= 0`, `maxCapacity > 0`.
- `availabilityStatus ∈ { AVAILABLE, FULL, READ_ERROR, DISABLED }`.

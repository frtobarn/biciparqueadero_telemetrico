# Contrato 3 — Puerto `BicycleParkingLotRepository`

| | |
|---|---|
| **Capas que conecta** | `PARKING` (`ParkingAvailabilityService`, llamador) ↔ `infrastructure` (`MongoBicycleParkingLotRepository`, implementador) |
| **Ubicación puerto** | `backend/src/core/ports/bicycle-parking-lot-repository.ts` |
| **Implementado por** | `backend/src/infrastructure/repositories/MongoBicycleParkingLotRepository.ts` |
| **Colección** | `bicycle_parking_lots` |
| **Owner** | David `@D1010A1011` (infrastructure) |
| **Revisor** | Fabián `@frtobarn` |

> **No modificable unilateralmente.** Puerto de persistencia entre el servicio de parqueaderos y el
> adaptador Mongo. Cambiar firmas exige acuerdo de ambos owners.

---

## Interfaz (TypeScript)

```ts
// core/ports/bicycle-parking-lot-repository.ts
import { BicycleParkingLot } from '../domain/bicycle-parking-lot';

export interface BicycleParkingLotRepository {
  findByNodeId(nodeId: string): Promise<BicycleParkingLot | null>;
  findById(lotId: string): Promise<BicycleParkingLot | null>;
  findAllActiveLots(): Promise<BicycleParkingLot[]>;
  save(lot: BicycleParkingLot): Promise<void>;
}
```

## Operaciones

### `findByNodeId(nodeId)`
| | |
|---|---|
| **Entrada** | `nodeId: string` — identidad del nodo 1:1 con el lote. No vacío. |
| **Salida** | `BicycleParkingLot` o `null` si ningún lote tiene ese `assignedNodeId`. |
| **Uso** | `ParkingAvailabilityService.updateFromObservation` (Contrato 2), ingesta de telemetría. |

### `findById(lotId)`
| | |
|---|---|
| **Entrada** | `lotId: string` — identificador primario (`_id`). No vacío. |
| **Salida** | `BicycleParkingLot` o `null`. |
| **Uso** | Operaciones administrativas (`REQ-USR-008`, futuras). |

### `findAllActiveLots()`
| | |
|---|---|
| **Entrada** | ninguna. |
| **Salida** | `BicycleParkingLot[]` — lotes con `availabilityStatus != DISABLED`. Lista vacía si no hay. |
| **Uso** | `MAP_QUERY.listCampusAvailability` (Contrato 5). |

### `save(lot)`
| | |
|---|---|
| **Entrada** | `lot: BicycleParkingLot` — agregado completo a persistir (upsert por `_id`). |
| **Salida** | `Promise<void>`. |
| **Uso** | Persistir el recálculo de ocupación y el seed inicial. |

## Documento persistido (`bicycle_parking_lots`)

Forma del documento en MongoDB (del Entregable 2, sección 2.2):

```json
{
  "_id": "lot_401_ingenieria",
  "name": "Biciparqueadero Edificio 401 - Ingeniería",
  "assignedNodeId": "node_ing_401",
  "location": { "buildingCode": "401", "latitude": 4.63712, "longitude": -74.08285 },
  "maxCapacity": 50,
  "currentOccupied": 38,
  "availabilityStatus": "AVAILABLE",
  "lastUpdatedAt": "2026-11-24T08:15:30.000Z"
}
```

| Campo | Tipo | Restricciones |
|---|---|---|
| `_id` (`lotId`) | `string` | Único primario. |
| `name` | `string` | Único, obligatorio. |
| `assignedNodeId` | `string` | **Único** (índice único, relación 1:1 con nodo), obligatorio. |
| `maxCapacity` | `int` | `> 0`. |
| `currentOccupied` | `int` | `>= 0`. |
| `availabilityStatus` | `string` | `∈ { AVAILABLE, FULL, READ_ERROR, DISABLED }`. |
| `location` | `object` | `{ buildingCode, latitude, longitude }`. |
| `lastUpdatedAt` | `date` | Marca de la última actualización válida. |

## Índices requeridos (tarea de `init-mongo.js`, owner David)

- Único sobre `assignedNodeId` (garantiza 1:1 nodo↔lote).
- (Opcional) sobre `availabilityStatus` para filtrar lotes activos.

> `availableSpots` **no se persiste**: es derivado (`getAvailableSpots()`), se calcula al vuelo para
> evitar inconsistencia frente a `maxCapacity`/`currentOccupied` (Entregable 2, sección 2.1).

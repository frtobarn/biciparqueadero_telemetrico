# Contrato 5 — HTTP `GET /api/v1/parking-lots`

| | |
|---|---|
| **Capas que conecta** | `PWA` (`ParkingAvailabilityView`, cliente) ↔ `API`/`MAP_QUERY` (servidor) |
| **Ubicación ruta** | `backend/src/presentation/http/routes/parking-routes.ts` |
| **Esquema Fastify** | `backend/src/presentation/http/schemas/parking-schemas.ts` |
| **Cliente tipado** | `frontend/src/api/bike-guardian-api.ts` |
| **Owner backend** | Mateo `@mattsar` |
| **Owner frontend** | Sebastián `@sebas2404` |
| **Revisores** | David (backend) / Rosario (frontend) |

> **No modificable unilateralmente.** Contrato HTTP entre la PWA y la API. Un cambio de forma del
> JSON de respuesta rompe el cliente; requiere acuerdo de los owners de backend y frontend.

---

## Petición

```
GET /api/v1/parking-lots
```

| | |
|---|---|
| **Método** | `GET` |
| **Parámetros** | ninguno (este incremento). |
| **Headers** | `Accept: application/json`. |
| **Cuerpo** | ninguno. |

## Respuesta exitosa — `200 OK`

Devuelve `AvailabilityMapView`: el estado consolidado de todos los lotes activos
(`findAllActiveLots`, Contrato 3). `availableSpots` viene **calculado** por el servidor
(`max(0, maxCapacity - currentOccupied)`), nunca almacenado.

```json
{
  "count": 2,
  "lots": [
    {
      "lotId": "lot_401_ingenieria",
      "name": "Biciparqueadero Edificio 401 - Ingeniería",
      "maxCapacity": 50,
      "availableSpots": 12,
      "availabilityStatus": "AVAILABLE",
      "location": { "latitude": 4.63712, "longitude": -74.08285 },
      "lastUpdatedAt": "2026-11-24T08:15:30.000Z"
    },
    {
      "lotId": "lot_453_ciencias",
      "name": "Biciparqueadero Edificio 453 - Ciencias",
      "maxCapacity": 30,
      "availableSpots": 0,
      "availabilityStatus": "FULL",
      "location": { "latitude": 4.63801, "longitude": -74.08410 },
      "lastUpdatedAt": "2026-11-24T08:14:10.000Z"
    }
  ]
}
```

### Campos de cada `lot`

| Campo | Tipo | Significado | Restricciones |
|---|---|---|---|
| `lotId` | `string` | Identificador del biciparqueadero. | No vacío. |
| `name` | `string` | Nombre legible mostrado en la UI. | No vacío. |
| `maxCapacity` | `int` | Capacidad total configurada. | `> 0`. |
| `availableSpots` | `int` | Cupos libres **calculados** `max(0, maxCapacity - currentOccupied)`. | `>= 0`. |
| `availabilityStatus` | `string` | Estado del lote. | `∈ { AVAILABLE, FULL, READ_ERROR, DISABLED }`. |
| `location` | `object` | Coordenadas para el mapa. | `{ latitude: number, longitude: number }`. |
| `lastUpdatedAt` | `string` ISO 8601 | Última actualización válida de ocupación. | La PWA la muestra como "última sincronización". |

## Semántica para la UI (Escenarios de REQ-USR-002)

| `availabilityStatus` | Qué muestra la PWA |
|---|---|
| `AVAILABLE` | "Disponibles: N" (Escenarios 1, 2, 4). |
| `FULL` | "Lleno (100%)" y no elegible (Escenario 3, `BR-02`). |
| `READ_ERROR` | "Sincronización interrumpida / Estado por confirmar" + `lastUpdatedAt` (Escenario 6, E1). |
| `DISABLED` | No se incluye en la respuesta (filtrado por `findAllActiveLots`). |

## Códigos de estado

| Código | Cuándo |
|---|---|
| `200 OK` | Siempre que la consulta resuelva (incluso con `count: 0` y `lots: []`). |
| `500` | Fallo de persistencia no controlado (contrato de error genérico de Fastify). |

## Nota de consistencia (`BR-03`)

El mapa y la lista de la PWA consumen **esta misma** respuesta: no hay dos fuentes de disponibilidad.
Esto garantiza la consistencia mapa↔lista del Escenario 4.

## Fase 2 (diferido)

El proveedor de mapa real (MapLibre) se integra después; en este incremento la PWA renderiza la
lista/mapa con las `location` que entrega este endpoint, usando el **stub de mapa** (Contrato 7).

# Contratos de implementación — Incremento REQ-USR-002 (Cupos disponibles)

| | |
|---|---|
| **Equipo** | G6IS (Team 6) |
| **Requerimiento** | `REQ-USR-002` — Sincronización inmediata de cupos disponibles |
| **Alcance** | Flujo de ocupación: `edge → MQTT → TELEMETRY → PARKING → MongoDB → MAP_QUERY → PWA` |
| **Fuente de verdad** | `docs/design/01_Architectural_and_Detailed_Design.md`, `docs/design/02_Interaction_and_Data_Design.md` (Diagrama de Secuencia 1.2), `ADR-0003`, `ADR-0010` |
| **Fecha** | 2026-11-24 |

---

## ¿Qué es un contrato aquí?

Un **acuerdo entre dos capas** (p. ej. presentación↔caso de uso, o caso de uso↔repositorio) que
fija el nombre del método/ruta, los datos de entrada (con significado y restricciones por campo),
la salida esperada y los códigos de estado. Permite que cada integrante avance en paralelo creando
**stubs** que devuelven exactamente lo acordado, sin bloquearse esperando al compañero.

> **Regla de oro:** ningún contrato se modifica de forma unilateral. Cualquier cambio exige acuerdo
> explícito de **ambas** capas implicadas y queda registrado en Git y en la tarjeta de Jira.

## Índice de contratos

| # | Contrato | Capas que conecta | Archivo |
|---|---|---|---|
| 1 | Payload de telemetría MQTT v1 | `edge-node` ↔ `TELEMETRY` | `01-mqtt-telemetry-payload.md` |
| 2 | Puerto `ParkingOccupancyPort` | `TELEMETRY` ↔ `PARKING` | `02-parking-occupancy-port.md` |
| 3 | Puerto `BicycleParkingLotRepository` | `PARKING` ↔ `infrastructure` | `03-bicycle-parking-lot-repository.md` |
| 4 | Puerto `TelemetryMessageRepository` | `TELEMETRY` ↔ `infrastructure` | `04-telemetry-message-repository.md` |
| 5 | HTTP `GET /api/v1/parking-lots` | `PWA` ↔ `MAP_QUERY` (API) | `05-http-get-parking-lots.md` |
| 6 | HTTP `POST /api/v1/telemetry` (fallback) | `edge-node` ↔ `API` | `06-http-post-telemetry.md` |
| 7 | Stubs: `NotificationDispatchPort` y proveedor de mapa | `MONITOR`/`MAP_QUERY` ↔ externos | `07-stubs-dependencias-externas.md` |

## Convenciones aplicadas (ADR-0010)

- **Clases/Interfaces/Tipos:** `PascalCase` (`BicycleParkingLot`, `ParkingOccupancyPort`).
- **Métodos/propiedades:** `camelCase` (`updateFromObservation`, `availableSpots`).
- **Constantes y valores de enum:** `UPPER_SNAKE_CASE` (`AVAILABLE`, `READ_ERROR`).
- **Rutas HTTP y archivos de config:** `kebab-case` (`/api/v1/parking-lots`).
- **Colecciones MongoDB:** `snake_case` plural (`bicycle_parking_lots`).
- **Tópicos MQTT:** jerárquico con `/` (`bikeguardian/v1/nodes/{nodeId}/telemetry`).
- `core/domain` y `core/use-cases` **no** importan `fastify`, `mqtt` ni `mongodb`; todo cruce va por `core/ports`.

## Nota de alcance (fase 2 diferida)

Monitoreo de presencia (`REQ-USR-003`/`REQ-USR-004`), alertas y notificaciones push reales, caché
Redis y mapa MapLibre real están **DIFERIDOS**. Los campos y firmas que pertenecen a esa fase se
marcan explícitamente como *Fase 2 (diferido)* dentro de cada contrato para no romper compatibilidad
cuando se implementen.

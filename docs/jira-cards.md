# Tarjetas de Jira — Incremento REQ-USR-002 (listas para cargar)

Cada tarjeta cumple el *Definition of Ready* y los **6 elementos obligatorios** de la clase:
**Objetivo, Dependencias, Entrada (Input), Evidencia, Contrato, Dos roles (Owner + Revisor)**.
Tareas pequeñas y asignables. El contrato referenciado vive en `docs/contracts/`.

> Convención de IDs: reutilizamos los prefijos del plan de tareas (`T-INF`, `T-DB`, `T-BCK`,
> `T-FRT`, `T-EDG`). Rama de trabajo sugerida bajo cada tarjeta.

---

## T-INF-01 — Migrar toolchain y contenedores a TypeScript

- **Objetivo:** Que `backend`, `frontend` y `edge-node` compilen TypeScript (`ADR-0010`): añadir
  `tsconfig.json` por paquete, ajustar `package.json` (scripts `build`/`dev` con `tsc`/`tsx`) y los
  `Dockerfile`/`docker-compose` para el build TS; redeploy del stack `team-6` en GCP.
- **Dependencias:** Ninguna de código (es la base). Coordina con David (Mongo) para el redeploy conjunto.
- **Entrada (Input):** El esqueleto JS actual y la estructura de carpetas de `ADR-0010`.
- **Evidencia:** `docker compose up -d --build` levanta los 5 contenedores en GCP sin errores de
  compilación; `docker compose ps` muestra mongo/mqtt `healthy`.
- **Contrato:** N/A (infra). Respeta la estructura de `ADR-0010`.
- **Roles:** Owner **Fabián `@frtobarn`** · Revisor **Mateo `@mattsar`**.
- Rama: `feat/T-INF-01-migracion-typescript`

---

## T-DB-01 — Colección `bicycle_parking_lots` + seed + índices

- **Objetivo:** Crear en `init-mongo.js` la colección `bicycle_parking_lots` con índice **único**
  sobre `assignedNodeId` (1:1 nodo↔lote), confirmar el índice TTL de `processed_telemetry_messages`
  (24 h) y cargar datos semilla de al menos 2 parqueaderos (seed de `REQ-USR-008`).
- **Dependencias:** T-INF-01 (stack TS levantado).
- **Entrada (Input):** Especificación de colecciones del Entregable 2 (sección 2.2).
- **Evidencia:** `mongosh` muestra la colección, el índice único y los documentos semilla
  (`db.bicycle_parking_lots.getIndexes()` y `countDocuments()`).
- **Contrato:** `docs/contracts/03-bicycle-parking-lot-repository.md` (forma del documento e índices).
- **Roles:** Owner **David `@D1010A1011`** · Revisor **Fabián `@frtobarn`**.
- Rama: `feat/T-DB-01-parking-lots-collection`

---

## T-DB-02 — `MongoTelemetryMessageRepository.ts` (idempotencia)

- **Objetivo:** Implementar `claim(messageId, receivedAt): boolean` con inserción atómica y manejo
  del error de clave duplicada (`11000`).
- **Dependencias:** T-DB-01 (colección e índices).
- **Entrada (Input):** `messageId` (UUID) y `receivedAt` desde el caso de uso de ingesta.
- **Evidencia:** Prueba manual: primer `claim` → `true`; segundo con el mismo id → `false`.
- **Contrato:** `docs/contracts/04-telemetry-message-repository.md`.
- **Roles:** Owner **David `@D1010A1011`** · Revisor **Fabián `@frtobarn`**.
- Rama: `feat/T-DB-02-telemetry-message-repo`

---

## T-DB-03 — `MongoBicycleParkingLotRepository.ts`

- **Objetivo:** Implementar `findByNodeId`, `findById`, `findAllActiveLots`, `save` sobre
  `bicycle_parking_lots`.
- **Dependencias:** T-DB-01.
- **Entrada (Input):** `nodeId` / `lotId` / agregado `BicycleParkingLot` según el caso.
- **Evidencia:** `findByNodeId("node_ing_401")` devuelve el lote semilla; `save` persiste el cambio
  de `currentOccupied`; `findAllActiveLots` excluye `DISABLED`.
- **Contrato:** `docs/contracts/03-bicycle-parking-lot-repository.md`.
- **Roles:** Owner **David `@D1010A1011`** · Revisor **Fabián `@frtobarn`**.
- Rama: `feat/T-DB-03-parking-lot-repo`

---

## T-BCK-01 — Dominio: `BicycleParkingLot` + `ObservationOutcome` + puertos

- **Objetivo:** Implementar en `core/domain` las clases `BicycleParkingLot` (con `applyOccupancy`,
  `markNodeFault`, `getAvailableSpots`, `isFull`), la jerarquía `ObservationOutcome`
  (`OccupancyCountOutcome`, `ReaderFaultOutcome`; `TagScanOutcome` declarado para Fase 2) y las
  interfaces en `core/ports` (`ParkingOccupancyPort`, `BicycleParkingLotRepository`,
  `TelemetryMessageRepository`). `core` no importa `fastify`/`mqtt`/`mongodb`.
- **Dependencias:** Contratos aceptados (lunes). No depende de la implementación de David (usa los puertos).
- **Entrada (Input):** Firmas del Entregable 1 (diagramas de clases).
- **Evidencia:** `tsc` compila; `getAvailableSpots()` devuelve `max(0, maxCapacity - currentOccupied)`;
  `applyOccupancy` con `occupied >= maxCapacity` deja estado `FULL`.
- **Contrato:** `docs/contracts/02-parking-occupancy-port.md`, `03`, `04`.
- **Roles:** Owner **Mateo `@mattsar`** · Revisor **David `@D1010A1011`**.
- Rama: `feat/T-BCK-01-domain-parking`

---

## T-BCK-02 — Casos de uso: `TelemetryIngestionService` + `ParkingAvailabilityService`

- **Objetivo:** Implementar la ingesta idempotente (`claim` → clasificar outcome → delegar en
  `ParkingOccupancyPort`) y `ParkingAvailabilityService.updateFromObservation` con el recálculo de
  cupos y el manejo de `READ_ERROR`.
- **Dependencias:** T-BCK-01 (dominio y puertos). Usa **stub** del repo mientras David termina T-DB-02/03.
- **Entrada (Input):** `ObservationOutcome` ya validado.
- **Evidencia:** Los 4 casos del Contrato 1: `ACCEPTED`, `DUPLICATE`, `READ_ERROR`, `REJECTED`.
- **Contrato:** `docs/contracts/01`, `02`, `04`.
- **Roles:** Owner **Mateo `@mattsar`** · Revisor **David `@D1010A1011`**.
- Rama: `feat/T-BCK-02-use-cases-ingesta-parking`

---

## T-BCK-03 — Presentación: ruta `GET /parking-lots`, `POST /telemetry` y handler MQTT

- **Objetivo:** Implementar en `presentation/http` la ruta `GET /api/v1/parking-lots` (con esquema
  Fastify) y `POST /api/v1/telemetry` (fallback), y en `presentation/mqtt` el handler suscrito a
  `bikeguardian/v1/nodes/+/telemetry`, todos delegando en los casos de uso. Cablear en `app.ts`.
- **Dependencias:** T-BCK-02.
- **Entrada (Input):** Payload MQTT/HTTP (Contratos 1 y 6); consultas HTTP de la PWA.
- **Evidencia:** `curl GET /api/v1/parking-lots` → 200 con `availableSpots`; `POST /telemetry` → 202/200/409;
  publicar por MQTT cambia los cupos.
- **Contrato:** `docs/contracts/05`, `06`, `01`.
- **Roles:** Owner **Mateo `@mattsar`** · Revisor **David `@D1010A1011`**.
- Rama: `feat/T-BCK-03-presentation-routes-mqtt`

---

## T-FRT-01 — Cliente HTTP tipado `bike-guardian-api.ts`

- **Objetivo:** Configurar React+TS (Vite) y el cliente tipado con la interfaz de respuesta de
  `GET /api/v1/parking-lots`; manejar estados de carga y error.
- **Dependencias:** Contrato 5 aceptado. Avanza contra un **stub** de la API hasta que T-BCK-03 esté listo.
- **Entrada (Input):** `AvailabilityMapView` del Contrato 5.
- **Evidencia:** El cliente consume el backend en GCP y tipa la respuesta sin `any`.
- **Contrato:** `docs/contracts/05-http-get-parking-lots.md`.
- **Roles:** Owner **Sebastián `@sebas2404`** · Revisor **Rosario `@Riam14`**.
- Rama: `feat/T-FRT-01-api-client`

---

## T-FRT-02 — `ParkingAvailabilityView.tsx` + integración en `App.tsx`

- **Objetivo:** Mostrar en tiempo real por cada lote: `name`, `availableSpots`, `maxCapacity` y
  estado (`AVAILABLE` "Disponibles: N", `FULL` "Lleno (100%)", `READ_ERROR` "Sin sincronizar" +
  `lastUpdatedAt`), sin recarga manual (polling o refresco periódico).
- **Dependencias:** T-FRT-01; stub de mapa (Contrato 7.2).
- **Entrada (Input):** Respuesta del cliente tipado.
- **Evidencia:** En vivo: al publicar ocupación desde el edge, el contador de la PWA cambia solo
  (Escenarios 1–4 y 6 de REQ-USR-002).
- **Contrato:** `docs/contracts/05`, `07` (stub de mapa).
- **Roles:** Owner **Sebastián `@sebas2404`** · Revisor **Rosario `@Riam14`**.
- Rama: `feat/T-FRT-02-parking-availability-view`

---

## T-EDG-01 — Constructor de payload de ocupación (`payload-builder.ts`)

- **Objetivo:** Construir el `NodeTelemetryPayload` de ocupación en TS: `schemaVersion`, `nodeId`,
  `messageId` (UUID), `timestamp` ISO, `occupiedCount`, `cameraHealthy`. Para el incremento, el
  `occupiedCount` se simula (RFID/visión real = Fase 2).
- **Dependencias:** Contrato 1 aceptado.
- **Entrada (Input):** Conteo de ocupación (simulado) + identidad del nodo.
- **Evidencia:** El payload generado valida contra el esquema que espera `TelemetryIngestionService`.
- **Contrato:** `docs/contracts/01-mqtt-telemetry-payload.md`.
- **Roles:** Owner **Rosario `@Riam14`** · Revisor **Sebastián `@sebas2404`**.
- Rama: `feat/T-EDG-01-payload-builder`

---

## T-EDG-02 — Publicador MQTT con fallback HTTP (`edge-publisher.ts`)

- **Objetivo:** Publicar el payload por MQTT (QoS 1) al tópico del Contrato 1; si el broker no
  responde, caer al `POST /api/v1/telemetry` (Contrato 6).
- **Dependencias:** T-EDG-01.
- **Entrada (Input):** Payload de T-EDG-01; URL del broker / API en GCP.
- **Evidencia:** El backend registra `ACCEPTED` al recibir; los cupos cambian en Mongo y PWA.
- **Contrato:** `docs/contracts/01`, `06`.
- **Roles:** Owner **Rosario `@Riam14`** · Revisor **Sebastián `@sebas2404`**.
- Rama: `feat/T-EDG-02-edge-publisher`

---

## T-EDG-03 — Demo runner de cupos (`skeleton-demo-runner.ts`)

- **Objetivo:** Script para disparar en vivo durante la sustentación los caminos de REQ-USR-002:
  ocupación normal, llegada a 100% (`FULL`), mensaje duplicado (`messageId` repetido) y fallo de
  cámara (`cameraHealthy: false` → `READ_ERROR`).
- **Dependencias:** T-EDG-02.
- **Entrada (Input):** Parámetros del escenario a disparar.
- **Evidencia:** Cada camino se refleja en la PWA (Escenarios 1, 3, 5 y 6).
- **Contrato:** `docs/contracts/01`.
- **Roles:** Owner **Rosario `@Riam14`** · Revisor **Sebastián `@sebas2404`**.
- Rama: `feat/T-EDG-03-demo-runner`

---

## Orden de dependencias (resumen)

```
T-INF-01 ──► T-DB-01 ──► T-DB-02 / T-DB-03
                 │
T-BCK-01 ──► T-BCK-02 ──► T-BCK-03 ──► (integración)
   (stubs si falta DB)        ▲
T-FRT-01 ──► T-FRT-02 ────────┘ (stub API si falta backend)
T-EDG-01 ──► T-EDG-02 ──► T-EDG-03
```

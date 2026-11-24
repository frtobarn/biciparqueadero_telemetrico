# Plan de Trabajo y Asignación de Tareas Verificables — BikeGuardian (Incremento REQ-USR-002)

| | |
|---|---|
| **Equipo** | G6IS (Team 6) |
| **Estrategia de Incremento** | Primer incremento funcional **sobre** el Walking Skeleton ya entregado. Flujo extremo a extremo de **cupos**: Nodo Edge $\rightarrow$ Broker MQTT / Ingesta $\rightarrow$ Backend (3 Capas, migrado a **TypeScript**) $\rightarrow$ MongoDB $\rightarrow$ Frontend React PWA, desplegado en la VM GCP (`team-6`). |
| **Requerimiento Cubierto** | `REQ-USR-002` (Sincronización y consulta en tiempo real de cupos disponibles). |
| **Alcance Diferido (Fase 2)** | `REQ-USR-003` / `REQ-USR-004` (monitoreo de presencia RFID y alertas), notificaciones push reales, caché Redis y mapa MapLibre real. Se dejan **stubs según contrato** donde el caso de uso lo requiera. |
| **Fuente de Verdad** | `docs/design/01_Architectural_and_Detailed_Design.md`, `docs/design/02_Interaction_and_Data_Design.md` (Diagrama de Secuencia 1.2), `docs/contracts/`. El código JS previo es implementación de prueba; se migra a TS. |
| **Referencia de Convenciones** | `docs/decisions/0010-convenciones-de-codificacion-y-estructura.md` |
| **Contratos** | `docs/contracts/` (7 contratos) · **Flujo de Git** | `docs/git-workflow.md` · **Tarjetas Jira** | `docs/jira-cards.md` |

> **Nota de estado:** el Walking Skeleton fue un entregable previo (flujo end-to-end con señal de
> salud genérica). Este plan construye sobre él la lógica de negocio real de `REQ-USR-002`.

---

## 1. Prerrequisito de Acceso a la Máquina Virtual (CentOS)

Cada integrante genera su par de llaves SSH (`ssh-keygen -t ed25519`) y entrega su clave pública bajo el formato exigido por el docente (`<primera_letra_nombre><apellido>.txt`, en minúsculas, sin espacios ni caracteres especiales):

| Integrante | Usuario GitHub | Archivo de Llave SSH | Capa / Componente Principal |
|---|---|:---:|---|
| **Fabián Ricardo Tobar Numesqui** | `@frtobarn` | `ftobar.txt` | Infraestructura, Contenedores (`docker-compose`), Broker MQTT y Despliegue en CentOS |
| **Juan Sebastián Bernal Jiménez** | `@sebas2404` | `jbernal.txt` | Capa de Presentación Cliente (`frontend` — React + TypeScript PWA) |
| **Johan Mateo Velásquez Sarmiento** | `@mattsar` | `jvelasquez.txt` | Capa de Lógica de Negocio (`core`) y Capa de Entrada del Backend (`presentation` — Fastify TS) |
| **Juan David Míguez Alba** | `@D1010A1011` | `jmiguez.txt` | Base de Datos (`MongoDB`) y Capa de Acceso a Datos (`infrastructure` — Repositorios y Stubs TS) |
| **Rosario Isabel Agudelo Murrillo** | `@Riam14` | `ragudelo.txt` | Nodo de Borde Físico (`edge-node` en Raspberry Pi 3B — Adquisición y Publicación de Telemetría) |

---

## 2. Matriz de Tareas Verificables en el Repositorio

Cada tarea produce archivos concretos y verificables mediante *commits* en GitHub. El detalle de
cada tarjeta (con los 6 elementos del *Definition of Ready*) está en `docs/jira-cards.md`; el
contrato de cada interfaz, en `docs/contracts/`.

| ID Tarea | Responsable | Componente / Capa | Descripción Específica de la Tarea | Archivos Exactos a Auditar | Contrato | Revisor | Criterio de Aceptación (DoD) |
|:---:|---|---|---|---|---|---|---|
| **T-INF-01** | **Fabián Tobar** (`@frtobarn`) | Infra / Toolchain TS | Migrar `backend`, `frontend` y `edge-node` a build TypeScript (`tsconfig` por paquete, scripts `tsc`/`tsx`, `Dockerfile`/`docker-compose`) y redesplegar el stack `team-6` en GCP. | `/backend/tsconfig.json`<br>`/frontend/tsconfig.json`<br>`/edge-node/tsconfig.json`<br>`/docker-compose.yml`<br>`/backend/Dockerfile` | — (infra) | Mateo | `docker compose up -d --build` levanta los 5 contenedores en GCP; TS compila sin errores; mongo/mqtt `healthy`. |
| **T-DB-01** | **Juan David Míguez** (`@D1010A1011`) | Base de Datos | En `init-mongo.js`: colección `bicycle_parking_lots` con índice **único** sobre `assignedNodeId` (1:1), confirmar TTL 24h de `processed_telemetry_messages` y seed de ≥2 parqueaderos (seed `REQ-USR-008`). | `/infra/mongo/init-mongo.js` | `03` | Fabián | Colección, índice único y seed visibles vía `mongosh`. |
| **T-DB-02** | **Juan David Míguez** (`@D1010A1011`) | Acceso a Datos | Implementar `MongoTelemetryMessageRepository.ts` (`claim`) con inserción atómica y manejo de clave duplicada (`11000`). | `/backend/src/infrastructure/repositories/MongoTelemetryMessageRepository.ts` | `04` | Fabián | Primer `claim` → `true`; segundo con el mismo id → `false`. |
| **T-DB-03** | **Juan David Míguez** (`@D1010A1011`) | Acceso a Datos | Implementar `MongoBicycleParkingLotRepository.ts` (`findByNodeId`, `findById`, `findAllActiveLots`, `save`). | `/backend/src/infrastructure/repositories/MongoBicycleParkingLotRepository.ts` | `03` | Fabián | `findByNodeId` devuelve el lote semilla; `save` persiste la ocupación; `findAllActiveLots` excluye `DISABLED`. |
| **T-BCK-01** | **Johan Mateo Velásquez** (`@mattsar`) | Dominio (`core/domain`, `core/ports`) | Implementar `BicycleParkingLot` (`applyOccupancy`, `markNodeFault`, `getAvailableSpots`, `isFull`), `ObservationOutcome` (`OccupancyCountOutcome`, `ReaderFaultOutcome`; `TagScanOutcome` declarado Fase 2) y los puertos. `core` no importa `fastify`/`mqtt`/`mongodb`. | `/backend/src/core/domain/bicycle-parking-lot.ts`<br>`/backend/src/core/domain/observation-outcome.ts`<br>`/backend/src/core/ports/*.ts` | `02`,`03`,`04` | David | `tsc` compila; `getAvailableSpots()` = `max(0, maxCapacity − currentOccupied)`; `occupied >= maxCapacity` ⇒ `FULL`. |
| **T-BCK-02** | **Johan Mateo Velásquez** (`@mattsar`) | Casos de Uso (`core/use-cases`) | Implementar `TelemetryIngestionService` (claim → clasificar outcome → delegar) y `ParkingAvailabilityService.updateFromObservation` (recálculo + `READ_ERROR`). Usa stub de repo si la DB no está lista. | `/backend/src/core/use-cases/telemetry-ingestion-service.ts`<br>`/backend/src/core/use-cases/parking-availability-service.ts` | `01`,`02`,`04` | David | 4 casos del Contrato 1: `ACCEPTED`, `DUPLICATE`, `READ_ERROR`, `REJECTED`. |
| **T-BCK-03** | **Johan Mateo Velásquez** (`@mattsar`) | Presentación (`presentation/http`, `presentation/mqtt`) | Rutas `GET /api/v1/parking-lots` y `POST /api/v1/telemetry` (con esquemas Fastify) + handler MQTT suscrito a `bikeguardian/v1/nodes/+/telemetry`; cablear en `app.ts`. | `/backend/src/presentation/http/routes/parking-routes.ts`<br>`/backend/src/presentation/http/routes/telemetry-routes.ts`<br>`/backend/src/presentation/mqtt/telemetry-mqtt-handler.ts`<br>`/backend/src/app.ts` | `05`,`06`,`01` | David | `GET /parking-lots` → 200 con `availableSpots`; `POST /telemetry` → 202/200/409; publicar por MQTT cambia cupos. |
| **T-FRT-01** | **Juan Sebastián Bernal** (`@sebas2404`) | Cliente (`frontend/src/api`) | React+TS (Vite) y cliente tipado `bike-guardian-api.ts` con la interfaz de `AvailabilityMapView`; manejo de carga y error. Avanza contra stub de API si falta backend. | `/frontend/package.json`<br>`/frontend/tsconfig.json`<br>`/frontend/src/api/bike-guardian-api.ts` | `05` | Rosario | Consume el backend en GCP y tipa la respuesta sin `any`. |
| **T-FRT-02** | **Juan Sebastián Bernal** (`@sebas2404`) | Cliente (`frontend/src/components`) | `ParkingAvailabilityView.tsx` + integración en `App.tsx`: muestra `availableSpots`, `maxCapacity` y estado (`AVAILABLE`/`FULL`/`READ_ERROR` con `lastUpdatedAt`) sin recarga manual. Usa stub de mapa (Contrato 7.2). | `/frontend/src/components/ParkingAvailabilityView.tsx`<br>`/frontend/src/App.tsx` | `05`,`07` | Rosario | En vivo: publicar ocupación desde el edge cambia el contador de la PWA (Escenarios 1–4 y 6 de `REQ-USR-002`). |
| **T-EDG-01** | **Rosario Agudelo** (`@Riam14`) | Nodo de Borde (`edge-node`) | `payload-builder.ts` en TS: `NodeTelemetryPayload` de ocupación (`schemaVersion`, `nodeId`, `messageId` UUID, `timestamp`, `occupiedCount`, `cameraHealthy`). `occupiedCount` simulado (RFID/visión = Fase 2). | `/edge-node/package.json`<br>`/edge-node/tsconfig.json`<br>`/edge-node/src/payload-builder.ts` | `01` | Sebastián | El payload valida contra el esquema que espera `TelemetryIngestionService`. |
| **T-EDG-02** | **Rosario Agudelo** (`@Riam14`) | Nodo de Borde (`edge-node`) | `edge-publisher.ts`: publica por MQTT (QoS 1) al tópico del Contrato 1; fallback a `POST /api/v1/telemetry` si el broker no responde. | `/edge-node/src/edge-publisher.ts` | `01`,`06` | Sebastián | El backend registra `ACCEPTED`; los cupos cambian en Mongo y PWA. |
| **T-EDG-03** | **Rosario Agudelo** (`@Riam14`) | Nodo de Borde (Validación E2E) | `skeleton-demo-runner.ts`: dispara en vivo ocupación normal, 100% (`FULL`), `messageId` duplicado y `cameraHealthy:false` (`READ_ERROR`). | `/edge-node/src/skeleton-demo-runner.ts`<br>`/edge-node/README.md` | `01` | Sebastián | Cada camino se refleja en la PWA (Escenarios 1, 3, 5 y 6). |

> **Diferido a Fase 2 (con stubs según contrato):** monitoreo de presencia (`REQ-USR-003`/`004`,
> `MonitoringSession`, `AbsenceIncident`, `MonitoringUseCaseService`), `StubNotificationDispatchAdapter`
> (Contrato 7.1), mapa MapLibre real y caché Redis. No forman parte del merge del miércoles.

---

## 3. Secuencia de Integración del Incremento (Hitos hacia el Miércoles)

1. **Hito 1 — Base TS + DB (Lun–Mar):** Fabián (`T-INF-01`) deja el build TypeScript y el redeploy; Juan David (`T-DB-01`) crea `bicycle_parking_lots` con índice único y seed.
2. **Hito 2 — Núcleo backend + persistencia (Mar):** Mateo (`T-BCK-01`, `T-BCK-02`) implementa dominio y casos de uso (con stub de repo si hace falta); Juan David (`T-DB-02`, `T-DB-03`) entrega los repositorios Mongo. Se verifican los 4 casos del Contrato 1 (`ACCEPTED`/`DUPLICATE`/`READ_ERROR`/`REJECTED`).
3. **Hito 3 — Edge + PWA en paralelo (Mar):** Rosario (`T-EDG-01..03`) apunta el publicador a la VM GCP; Sebastián (`T-FRT-01`, `T-FRT-02`) conecta la PWA a `GET /api/v1/parking-lots` (contra stub de API mientras el backend se termina).
4. **Hito 4 — Ensayo general end-to-end (Mié mañana):** vaciar datos → el edge publica ocupación → verificar que `availableSpots` cambia en MongoDB y en la PWA, que al llegar a capacidad se marca `FULL (100%)` y que `cameraHealthy:false` muestra `READ_ERROR`. Luego **unificar a una sola rama por repo** (`main`) y redeploy en GCP.
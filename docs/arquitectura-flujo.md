# Arquitectura y flujo del backend — BikeGuardian

Documentación por ingeniería inversa de cómo está organizado el backend y cómo
viaja un dato de punta a punta. El backend sigue **arquitectura hexagonal**
(puertos y adaptadores) en tres capas, alineada con `ADR-0003` y `ADR-0010`.

Objetivo de esta organización: que la **lógica de negocio** (el caso de uso) no
dependa de ningún detalle técnico (MQTT, HTTP, el driver de Mongo). Los detalles
técnicos viven en la periferia y se **inyectan** desde un único punto de ensamblado.

---

## 1. Las tres capas

```
                        ENTRADA                              SALIDA
                 (adaptadores "driving")              (adaptadores "driven")
   ┌─────────────────────────────────┐          ┌────────────────────────────┐
   │ presentation/                   │          │ infrastructure/            │
   │  ├─ mqtt/telemetry-mqtt-handler │          │  repositories/             │
   │  └─ http/routes/telemetry-routes│          │  telemetry-signal-repo     │
   └────────────────┬────────────────┘          └─────────────▲──────────────┘
                    │  invoca                                  │ invoca
                    ▼                                          │
          ┌──────────────────────────────────────────────────────────┐
          │ core/use-cases/telemetry-ingestion-service.js             │
          │ Lógica: idempotencia + orquestación. SIN drivers.         │
          └──────────────────────────────────────────────────────────┘
```

**Regla de dependencia:** las flechas apuntan hacia el centro. Presentación e
infraestructura conocen al core; el core **no conoce a nadie**.

### Capa 1 — Presentación (adaptadores de entrada / "driving")

Traducen el mundo exterior al lenguaje del caso de uso. No contienen lógica de
negocio ni acceden a la base de datos.

| Archivo | Responsabilidad |
|---|---|
| `backend/src/presentation/mqtt/telemetry-mqtt-handler.js` | Suscriptor MQTT. Parsea el JSON crudo, valida lo mínimo (`messageId`, `nodeId`), arma una `observation` y llama al caso de uso. |
| `backend/src/presentation/http/routes/telemetry-routes.js` | Rutas HTTP (`/api/v1/health`, `GET/POST/DELETE /api/v1/signals`). Validan con esquemas JSON de Fastify y delegan en el caso de uso. |

### Capa 2 — Core / caso de uso (la lógica)

| Archivo | Responsabilidad |
|---|---|
| `backend/src/core/use-cases/telemetry-ingestion-service.js` | **Lógica de negocio del esqueleto:** deduplicar por `messageId`, persistir la señal, crear señal manual, listar y limpiar. |

Lo que hace especial a este archivo: **no importa** `mqtt`, ni `fastify`, ni
`mongodb`. Solo habla con un "repositorio" abstracto que recibe por parámetro. Eso
lo hace testeable (se le puede inyectar un repo falso) y portable (cambiar de base
de datos no lo toca).

### Capa 3 — Infraestructura (adaptador de salida / "driven")

| Archivo | Responsabilidad |
|---|---|
| `backend/src/infrastructure/repositories/telemetry-signal-repository.js` | **Único lugar que toca MongoDB.** Implementa `claim`, `saveSignal`, `findRecentSignals`, `deleteAllSignals` sobre las colecciones `processed_telemetry_messages` y `telemetry_signals`. |

---

## 2. ¿Dónde están los drivers?

No hay drivers escritos a mano: se usan librerías, y todas se crean en la
**periferia** del sistema (capas 1 y 3), nunca en el core.

| Driver | Librería | Dónde se crea | Quién lo usa |
|---|---|---|---|
| MongoDB | `@fastify/mongodb` (driver nativo, sin ORM) | `backend/src/app.js` → `app.register(fastifyMongodb, ...)` | solo el repositorio, vía `app.mongo.db` |
| MQTT | `mqtt` | `backend/src/presentation/mqtt/telemetry-mqtt-handler.js` → `mqtt.connect(...)` | solo el handler MQTT |
| HTTP | `fastify` | `backend/src/app.js` → `Fastify({...})` | solo las rutas HTTP |

El servicio de ingesta (centro) nunca ve un driver. Si mañana se cambia MongoDB por
otra base, solo cambia `telemetry-signal-repository.js`; el caso de uso queda intacto.

---

## 3. El composition root: `backend/src/app.js`

Es el único archivo que conoce **todas** las piezas a la vez. Su trabajo es
construir la cadena de dependencias (infra → core → presentación) y conectar los
cables. Esto es **inyección de dependencias manual**:

```js
// 1. Levanta el driver de Mongo (infraestructura)
await app.register(fastifyMongodb, { forceClose: true, url: env.MONGO_URI });

// 2. Capa 3: el repositorio recibe la conexión Mongo
const repository = createTelemetrySignalRepository(app.mongo.db);

// 3. Capa 2: el caso de uso recibe el repositorio (no sabe que por dentro es Mongo)
const ingestionService = createTelemetryIngestionService(repository);

// 4a. Capa 1 (HTTP): las rutas reciben el caso de uso
await registerTelemetryRoutes(app, { ingestionService });

// 4b. Capa 1 (MQTT): el suscriptor recibe el MISMO caso de uso
const mqttClient = startTelemetrySubscriber({ ..., ingestionService, ... });
```

Consecuencia clave: **MQTT y HTTP comparten exactamente la misma lógica de ingesta**.
La configuración (puertos, URIs, tópico) se lee y valida en `backend/src/config/env.js`.

---

## 4. Flujo end-to-end de una señal del edge

```mermaid
sequenceDiagram
    participant Edge as edge-node<br/>(edge-publisher.js)
    participant MQTT as mosquitto<br/>(broker)
    participant Sub as presentation/mqtt<br/>(handler)
    participant UC as core/use-cases<br/>(ingestion-service)
    participant Repo as infrastructure<br/>(signal-repository)
    participant DB as mongodb

    Edge->>MQTT: publish QoS 1<br/>bikeguardian/v1/nodes/node_ing_401/telemetry
    MQTT->>Sub: entrega mensaje (raw JSON)
    Sub->>Sub: JSON.parse + validar messageId/nodeId
    Sub->>UC: accept(observation)
    UC->>Repo: claim(messageId, nodeId, observedAt)
    Repo->>DB: insertOne en processed_telemetry_messages
    alt messageId ya existía (duplicado QoS 1)
        DB-->>Repo: error 11000 (clave duplicada)
        Repo-->>UC: false
        UC-->>Sub: { result: "DUPLICATE" }
    else messageId nuevo
        DB-->>Repo: ok
        Repo-->>UC: true
        UC->>Repo: saveSignal({...})
        Repo->>DB: insertOne en telemetry_signals
        UC-->>Sub: { result: "ACCEPTED" }
    end
```

Paso a paso:

1. **`edge-node/src/edge-publisher.js`** publica cada 5 s en
   `bikeguardian/v1/nodes/node_ing_401/telemetry` un JSON con `schemaVersion`,
   `nodeId`, `timestamp`, `messageId` (UUID) y `health`.
2. **mosquitto** transporta el mensaje con QoS 1 (puede reentregar duplicados).
3. **`presentation/mqtt/telemetry-mqtt-handler.js`** (suscrito a `.../+/telemetry`)
   recibe el crudo, hace `JSON.parse`, valida lo mínimo y construye:
   ```js
   observation = { messageId, nodeId, schemaVersion, status, uptimeSeconds, observedAt }
   ```
   Luego llama `ingestionService.accept(observation)`.
4. **`core/use-cases/telemetry-ingestion-service.js`** aplica la lógica:
   - `repository.claim(messageId, ...)`: si el `messageId` ya existía, devuelve
     `DUPLICATE` y **se detiene** (idempotencia frente a QoS 1).
   - si es nuevo, `repository.saveSignal({...})` y devuelve `ACCEPTED`.
5. **`infrastructure/repositories/telemetry-signal-repository.js`** escribe en Mongo:
   `processed_telemetry_messages` (el `claim`, con índice único que rechaza
   duplicados vía error `11000`) y `telemetry_signals` (la señal).
6. **mongodb** persiste. Es la fuente de verdad.

---

## 5. Flujo de lectura (lo que ve la PWA)

```mermaid
sequenceDiagram
    participant UI as frontend<br/>(api.ts)
    participant Route as presentation/http<br/>(telemetry-routes)
    participant UC as core/use-cases<br/>(ingestion-service)
    participant Repo as infrastructure<br/>(signal-repository)
    participant DB as mongodb

    UI->>Route: GET /api/v1/signals?limit=20
    Route->>UC: listRecentSignals(limit)
    UC->>Repo: findRecentSignals(limit)
    Repo->>DB: find().sort({observedAt:-1}).limit()
    DB-->>Repo: documentos
    Repo-->>UC: señales
    UC-->>Route: señales
    Route-->>UI: { count, signals }
```

El frontend (`frontend/src/api.ts`) solo conoce la API HTTP. La ruta reutiliza el
**mismo caso de uso y el mismo repositorio** que la ingesta MQTT.

---

## 6. Idea central

La única diferencia entre una señal que llega por **MQTT** y una señal **manual**
creada por `POST /api/v1/signals` es **el adaptador de entrada** (capa 1). El núcleo
(`ingestion-service`) y la salida (`signal-repository`) son idénticos en ambos casos:

```
MQTT  ─┐
       ├─> ingestion-service ─> signal-repository ─> mongodb
HTTP  ─┘
```

Esto es exactamente lo que `app.js` cablea al inyectar el mismo `ingestionService`
tanto en las rutas HTTP como en el suscriptor MQTT.

---

## 7. Mapa de archivos

| Capa | Archivo | Rol |
|---|---|---|
| Ensamblado | `backend/src/app.js` | Composition root: crea e inyecta todo |
| Config | `backend/src/config/env.js` | Lee/valida variables de entorno |
| Presentación (entrada) | `backend/src/presentation/mqtt/telemetry-mqtt-handler.js` | Adaptador MQTT |
| Presentación (entrada) | `backend/src/presentation/http/routes/telemetry-routes.js` | Adaptador HTTP (rutas) |
| Core (lógica) | `backend/src/core/use-cases/telemetry-ingestion-service.js` | Caso de uso de ingesta |
| Infraestructura (salida) | `backend/src/infrastructure/repositories/telemetry-signal-repository.js` | Adaptador MongoDB |
| Productor externo | `edge-node/src/edge-publisher.js` | Simulador del nodo de borde |
| Consumidor externo | `frontend/src/api.ts` | Cliente HTTP de la PWA |

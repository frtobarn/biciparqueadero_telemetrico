# BikeGuardian — Walking Skeleton

Primera iteración del proyecto de Ingeniería de Software I (Equipo **G6IS / Team 6**):
un sistema mínimo que atraviesa **todas las capas** (Nodo de borde → MQTT → API → base de
datos → UI), se levanta con **un solo comando** y **todavía no implementa la lógica de
negocio**. Su objetivo es eliminar riesgo técnico temprano demostrando que todas las piezas
se conectan.

## ¿Qué es un walking skeleton?

Es la implementación más pequeña posible de la arquitectura completa, funcionando de punta a
punta. No resuelve aún el problema del usuario; demuestra que el frontend habla con la API,
que la API persiste en la base de datos, que el backend recibe telemetría por MQTT y que todo
se levanta igual en cualquier máquina. Sobre este esqueleto se agregan, historia por historia,
los "músculos" (la funcionalidad de `REQ-USR-002`, `REQ-USR-003`, `REQ-USR-004`).

## Flujo que demuestra el esqueleto

```
edge-node (RPi / simulador) --publish MQTT (QoS 1)--> Mosquitto --> Backend (suscriptor)
    --write--> MongoDB (fuente de verdad) --> Backend (GET /api) --> Frontend (PWA)
```

El nodo publica una **señal de salud** con su marca de tiempo; el backend la deduplica por
`messageId` y la guarda en MongoDB; el frontend consulta la API y la muestra en vivo.

## Stack

| Capa | Tecnología | Decisión |
|---|---|---|
| Nodo de borde | Node 20 + TypeScript (`tsx`) + `mqtt` (simulador para el esqueleto; RPi 3B en campo) | `ADR-0001` |
| Transporte | Eclipse Mosquitto 2.0 (MQTT, QoS 1) | `ADR-0003` |
| Backend | Node 20 + TypeScript (`tsx`) + Fastify 5 + MQTT, estructura hexagonal | `ADR-0003` |
| Base de datos | MongoDB 7.0 (driver nativo vía `@fastify/mongodb`, sin ORM) | `ADR-0004` |
| Frontend | React 19 + Vite + TypeScript | `ADR-0002` |
| Orquestación | Docker Compose v2 (modo desarrollo con hot-reload) | `ADR-0005` |
| Convenciones | TypeScript (backend, frontend y edge-node), nombres y estructura por capas | `ADR-0010` |

## Requisitos

- Docker Engine `>= 24` y Docker Compose v2 (`docker compose`).
- Git.

## Arranque rápido (local)

```bash
cp .env.example .env
docker compose up --build
```

La primera vez tarda (descarga imágenes e instala dependencias con `npm`). Cuando el
frontend esté listo, abre <http://localhost:6173>. El simulador de borde empieza a publicar
señales cada 5 s y verás la tabla llenarse sola.

> Puertos con prefijo `6xxx` por ser el Grupo 06. ¿Alguno ocupado? Cambia `WEB_PORT`,
> `API_PORT` o `MQTT_PORT` en tu `.env`.

## URLs

| Servicio | URL | Descripción |
|---|---|---|
| Frontend | <http://localhost:6173> | PWA React (Vite con hot-reload) |
| API health | <http://localhost:6000/api/v1/health> | Estado de la API y de MongoDB |
| API señales | <http://localhost:6000/api/v1/signals> | `GET` lista, `POST {"note":"..."}` escribe, `DELETE` borra todo |
| Proxy | <http://localhost:6173/api/v1/health> | La misma API a través del proxy de Vite |

MongoDB y Mosquitto **no se publican al host**: solo son accesibles dentro de la red del
Compose (`bike_network`). El broker se publica únicamente en `127.0.0.1` para el túnel SSH.

## Despliegue en el servidor (GCP / CentOS compartido)

El repositorio se clona/pullea tal cual y se levanta con el override de producción:

```bash
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

Diferencias de producción: el backend corre `npm start`, el frontend sirve el build con
`vite preview` y no se montan volúmenes de código.

### La Raspberry Pi real (sin exponer MQTT a internet)

El broker **no** se expone a internet. La RPi publica a través de un **túnel SSH** contra el
puerto que Mosquitto escucha en loopback del servidor:

```bash
# En la Raspberry Pi: abre el túnel (reenvía el 1883 local al 1883 del servidor)
ssh -N -L 1883:localhost:1883 <usuario>@<IP_SERVIDOR>

# La RPi publica a mqtt://localhost:1883 con el mismo contrato del simulador:
#   tópico:  bikeguardian/v1/nodes/<nodeId>/telemetry
#   payload: { schemaVersion, nodeId, timestamp, messageId, health }
```

Cuando la RPi publique de verdad, apaga el simulador: `docker compose stop edge-node`.

## Estructura

```
.
├── docker-compose.yml           # base (dev): mongodb, mosquitto, backend, frontend, edge-node
├── docker-compose.prod.yml      # override para el servidor
├── .env.example                 # plantilla de variables (el .env real no se versiona)
├── infra/
│   ├── mosquitto/mosquitto.conf # configuración del broker MQTT
│   └── mongo/init-mongo.js      # colecciones e índices (idempotencia + telemetría cruda)
├── edge-node/                   # simulador del nodo de borde (publicador MQTT)
│   ├── tsconfig.json
│   └── src/edge-publisher.ts
├── backend/                     # Fastify 5 + MQTT + MongoDB (3 capas, ADR-0003)
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts               # composition root: Mongo -> repo -> caso de uso -> rutas + MQTT
│       ├── config/env.ts
│       ├── core/
│       │   ├── ports/           # TelemetrySignalRepository (interfaz/puerto)
│       │   └── use-cases/       # TelemetryIngestionService (sin transporte ni BD)
│       ├── infrastructure/repositories/   # adaptador MongoDB (implementa el puerto)
│       └── presentation/
│           ├── http/routes/     # /api/v1/health, /api/v1/signals
│           └── mqtt/            # suscriptor de telemetría
└── frontend/                    # React + Vite + TS
    ├── Dockerfile
    ├── tsconfig.json
    ├── vite.config.ts           # proxy /api -> backend
    └── src/
        ├── api/index.ts         # único módulo que habla con la API
        ├── components/          # SystemStatusPanel, WriteSignalForm, SignalsTable
        ├── App.tsx              # compone los paneles
        ├── main.tsx
        └── styles.css
```

### Capas del backend (ADR-0003 / ADR-0010)

```
MQTT/HTTP ──> presentation ──> use-case ──> repository (puerto) ──> MongoDB
```

- **presentation**: traduce MQTT/HTTP ↔ caso de uso. Sin reglas ni acceso a BD.
- **core/use-cases**: orquesta la ingesta idempotente. No importa `mqtt`, `fastify` ni `mongodb`.
- **infrastructure/repositories**: único lugar con acceso a MongoDB.

## Comandos útiles

```bash
docker compose logs -f                 # logs de todos los servicios (o: logs -f backend)
docker compose ps                      # estado y salud de los contenedores
docker compose exec mongodb mongosh bike_guardian   # consola de MongoDB
docker compose stop edge-node          # apagar el simulador de borde
docker compose down                    # detener (los datos se conservan)
docker compose down -v                 # detener y BORRAR datos (re-ejecuta init-mongo.js)
```

## Notas de alcance

- **Idempotencia:** MQTT opera en QoS 1 (puede reentregar). Cada señal trae un `messageId`
  único; el backend lo reclama atómicamente y descarta duplicados (`ADR-0003`).
- **Sin lógica de negocio todavía:** no hay sesiones de monitoreo, cupos ni alertas; eso llega
  con las historias de usuario sobre este esqueleto.
- **Sin Redis ni Nginx en esta iteración:** se mantiene el mínimo que demuestra interconexión.
  Redis queda como caché opcional futura (`ADR-0004`); Nginx se evaluará si el servidor exige
  un único puerto público con TLS.
```

<EnvironmentContext>
This information is provided as context about user environment. Only consider it if it's relevant to the user request ignore it otherwise.

<OPEN-EDITOR-FILES>
<file name="\\wsl.localhost\Ubuntu-24.04\home\orbital-trash\projects\biciparqueadero_telemetrico\README_target.md" />
</OPEN-EDITOR-FILES>

<ACTIVE-EDITOR-FILE>
<file name="\\wsl.localhost\Ubuntu-24.04\home\orbital-trash\projects\biciparqueadero_telemetrico\README_target.md" />
</ACTIVE-EDITOR-FILE>
</EnvironmentContext>


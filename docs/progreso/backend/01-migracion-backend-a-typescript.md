# Progreso Backend — Migración del `backend` a TypeScript

> **Objetivo del documento:** explicar, paso a paso, el cambio ya realizado sobre el
> `backend` (de JavaScript a TypeScript, Fastify + MQTT + MongoDB) y dar a un compañero
> las instrucciones para **reproducir el mismo cambio por su cuenta en una rama nueva
> creada desde `main`**, subirlo y abrir el Pull Request a su nombre.

| | |
|---|---|
| **Equipo** | G6IS (Team 6) |
| **Alcance** | Paquete `backend/` (Fastify 5 + MQTT + MongoDB, 3 capas) |
| **Decisiones que lo motivan** | `ADR-0010` (TypeScript unificado), `ADR-0003` (capas `presentation`/`core`/`infrastructure` con puertos), `ADR-0004` (driver nativo `@fastify/mongodb`, sin Mongoose) |
| **Rama donde se hizo originalmente** | `fix/TypeScript-rebase` |
| **Base** | `main` (commit `893f9e9` al momento de escribir esto) |
| **Estado del flujo tras el cambio** | ✅ edge → MQTT → backend (TS) → MongoDB → API responde |

---

## 1. Contexto: por qué este cambio

`ADR-0010` (Aceptado) exige **TypeScript** en los tres paquetes. El backend del walking
skeleton estaba en JavaScript (`.js`, sin `tsconfig.json`). El propio ADR-0010 declara que
el beneficio central es que *"el compilador de TypeScript verifica automáticamente que los
llamadores e implementaciones respeten las firmas e interfaces diseñadas"* — justamente lo
que importa en el backend, que concentra los contratos (`ADR-0003`).

Además, `ADR-0003` y `ADR-0010` §2 dibujan la capa `core/` con **`domain/`, `use-cases/` y
`ports/`**. El skeleton solo tenía `use-cases/`. Esta migración aprovecha para introducir
`core/ports/` (interfaz del repositorio), resolviendo parcialmente esa desviación **sin
cambiar el comportamiento**.

> Este es el segundo paso de la migración. El primero (paquete `edge-node`) está
> documentado en `docs/progreso/mqtt/01-migracion-edge-node-a-typescript.md`.

---

## 2. Qué cambió exactamente

### 2.1 Mapa de archivos (todos `.js` → `.ts`)

| Acción | Archivo | Detalle |
|---|---|---|
| 🔁 `.js`→`.ts` | `src/app.ts` | Composition root. Tipado de `main(): Promise<void>`, `closeGracefully`; imports con extensión `.ts`. Lógica idéntica. |
| 🔁 `.js`→`.ts` | `src/config/env.ts` | Añade `interface Env` y tipa `required(name, fallback?)`. |
| 🔁 `.js`→`.ts` | `src/core/use-cases/telemetry-ingestion-service.ts` | Tipa el caso de uso: `TelemetryObservation`, `IngestionSummary`, `IngestionResult`, interfaz `TelemetryIngestionService`. Depende del **puerto**, no del driver. |
| 🔁 `.js`→`.ts` | `src/infrastructure/repositories/telemetry-signal-repository.ts` | Implementa el puerto. Tipa `Db` (de `mongodb`), documento `ProcessedMessageDoc`, y reemplaza `err.code === 11000` por un guard `isDuplicateKeyError(err: unknown)`. |
| 🔁 `.js`→`.ts` | `src/presentation/mqtt/telemetry-mqtt-handler.ts` | Tipa `MqttClient`, `FastifyBaseLogger`, `NodeTelemetryPayload` y las opciones del suscriptor. |
| 🔁 `.js`→`.ts` | `src/presentation/http/routes/telemetry-routes.ts` | Tipa `FastifyInstance` y los genéricos de ruta (`Querystring`, `Body`). Esquemas JSON de Fastify sin cambios. |
| ➕ Nuevo | `src/core/ports/telemetry-signal-repository.ts` | **Puerto** `TelemetrySignalRepository` + tipo `TelemetrySignal` (ADR-0003 §capas). |
| ➕ Nuevo | `backend/tsconfig.json` | `strict`, `target ES2022`, `module ESNext`, `moduleResolution bundler`, `allowImportingTsExtensions`, `types: ["node"]`, `noEmit`. |
| ✏️ Modificado | `backend/package.json` | `main`→`src/app.ts`; scripts `start`/`dev` con `tsx`; nuevo `typecheck`; devDeps `tsx`, `typescript`, `@types/node`. |
| ❌ Eliminado | los 6 `.js` originales | Sustituidos por sus `.ts`. |
| ❌ Eliminado | `backend/package-lock.json` | Obsoleto al cambiar dependencias; se regenera al instalar. |

> El `backend/Dockerfile` **no se tocó**: hace `npm install` + `COPY . .` + `npm start`,
> y `npm start` ahora ejecuta `tsx src/app.ts`.

### 2.2 Estructura resultante del backend

```text
backend/
├── Dockerfile
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── config/
    │   └── env.ts
    ├── core/
    │   ├── ports/                      # ← NUEVO (ADR-0003 / ADR-0010 §2)
    │   │   └── telemetry-signal-repository.ts
    │   └── use-cases/
    │       └── telemetry-ingestion-service.ts
    ├── infrastructure/
    │   └── repositories/
    │       └── telemetry-signal-repository.ts
    └── presentation/
        ├── http/routes/
        │   └── telemetry-routes.ts
        └── mqtt/
            └── telemetry-mqtt-handler.ts
```

Se mantiene la independencia de capas de `ADR-0003`: `core/` no importa `fastify`,
`mqtt` ni `mongodb`. El driver de MongoDB solo aparece en `infrastructure/`.

---

## 3. ⚠️ Detalle de Docker que SÍ importa (lección aprendida)

El servicio `backend` monta un **volumen nombrado** `backend_node_modules:/app/node_modules`
(ver `docker-compose.yml`). Ese volumen **oculta** el `node_modules` de la imagen: si solo
reconstruyes la imagen, Docker sigue usando el `node_modules` viejo del volumen y verás:

```
sh: tsx: not found
```

Por eso, tras agregar `tsx` como dependencia, hay que **refrescar el volumen** una vez:

```bash
docker compose stop backend
docker compose rm -f backend
docker volume rm biciparqueadero_telemetrico_backend_node_modules
docker compose up -d backend
```

(El `edge-node` no tiene este problema porque no monta volumen de `node_modules`.)

---

## 4. Verificación que se hizo (lo mismo que debes repetir tú)

```bash
# 1) Reconstruir el backend
docker compose up -d --build backend

# 2) Refrescar el volumen de node_modules (ver §3) si aparece "tsx: not found"
docker compose stop backend && docker compose rm -f backend
docker volume rm biciparqueadero_telemetrico_backend_node_modules
docker compose up -d backend

# 3) Logs: debe listar "Server listening", "[MQTT] Conectado", "[MQTT] Suscrito"
#    y "[MQTT] node_ing_401 ACCEPTED (...)" cada 5 s
docker compose logs --tail=20 backend

# 4) Endpoints (puerto 3000 sin .env; 6000 si copiaste .env.example a .env)
curl http://localhost:3000/api/v1/health
#   -> {"status":"ok","database":"up","time":"..."}
curl -X POST http://localhost:3000/api/v1/signals \
     -H "Content-Type: application/json" -d '{"note":"prueba-migracion-ts"}'
#   -> {"result":"CREATED","messageId":"..."}
curl "http://localhost:3000/api/v1/signals?limit=2"
#   -> la señal manual + señales de node_ing_401

# 5) Type-check dentro del contenedor (exit 0)
docker compose exec -T backend npx tsc --noEmit
```

Resultado esperado (ya comprobado en `fix/TypeScript-rebase`): health `up`, POST `CREATED`,
GET con señales frescas, y `tsc` exit 0.

---

## 5. Instrucciones para el compañero: reproducir el cambio en TU rama

### Paso 0 — Prepara tu repo

```bash
git checkout main
git pull origin main
```

### Paso 1 — Crea una rama nueva desde `main` (kebab-case, ADR-0010)

```bash
git checkout -b feat/backend-typescript
```

(No reutilices `fix/TypeScript-rebase`, que es la rama del trabajo original.)

> **Alcance de este PR (ver reparto completo en el doc del edge-node, §7):** además del
> paquete `backend/`, este PR es dueño de los archivos **transversales**: `README.md`,
> `.gitignore`, la carpeta `docs/progreso/` y el rename de colección en
> `infra/mongo/init-mongo.js` (que va junto al cambio del repositorio, §7). **No** toca
> `edge-node/`, `frontend/` ni `docker-compose.yml`.

### Paso 2 — Aplica los cambios. **Haz UNA sola** de las dos opciones.

**Opción A — Traer los archivos desde la rama ya hecha (rápida):**

```bash
# Paquete backend + archivos transversales que pertenecen a este PR
git checkout fix/TypeScript-rebase -- \
  backend/ \
  infra/mongo/init-mongo.js \
  README.md \
  .gitignore \
  docs/progreso/

# Garantiza que los .js viejos y el lock queden fuera de tu rama
git rm --ignore-unmatch \
  backend/src/app.js \
  backend/src/config/env.js \
  backend/src/core/use-cases/telemetry-ingestion-service.js \
  backend/src/infrastructure/repositories/telemetry-signal-repository.js \
  backend/src/presentation/mqtt/telemetry-mqtt-handler.js \
  backend/src/presentation/http/routes/telemetry-routes.js \
  backend/package-lock.json

# Quita del índice el metadato de Windows que ya no debe versionarse
git rm --cached --ignore-unmatch "docs/resumen_de_clase_y_lista_de_tareas.md:Zone.Identifier"
```

**Opción B — Rehacerlos a mano** siguiendo §2.1 + §7 (si quieres entender cada archivo). La
fuente de verdad del contenido son los archivos reales en `fix/TypeScript-rebase`.

### Paso 3 — Verifica localmente (igual que la §4, incluida la nota de volumen §3)

### Paso 4 — Commit

```bash
git add backend/ infra/mongo/init-mongo.js README.md .gitignore docs/progreso/
git status   # +6 .ts, +ports/, +tsconfig.json, ~package.json, -6 .js, -lock,
             # ~init-mongo.js (telemetry_raw), ~README, ~.gitignore, +docs/progreso/,
             # -docs/...:Zone.Identifier
git commit -m "feat(backend): migrar a TypeScript con core/ports y colección telemetry_raw (ADR-0010, ADR-0003, ADR-0004)"
```

### Paso 5 — Sube y abre el PR

```bash
git push -u origin feat/backend-typescript
```

En GitHub (`sebas2404/biciparqueadero_telemetrico`): PR con **base `main`** ←
**compare `feat/backend-typescript`**. Título sugerido:
`feat(backend): migración a TypeScript (ADR-0010 / ADR-0003)`. En la descripción enlaza
este documento, `ADR-0010` y `ADR-0003`, y pega la verificación (`tsc` exit 0 + endpoints).

### Paso 6 — Registra abajo que lo subiste tú (§6).

---

## 6. Registro de quién subió el cambio

| Fecha | Integrante (GitHub) | Rama creada desde `main` | Commit | PR | Verificación (endpoints + `tsc`) |
|---|---|---|---|---|---|
| 2026-11-30 | @frtobarn (trabajo original) | `fix/TypeScript-rebase` | _pendiente de commit_ | — | ✅ |
| _(completar)_ | _@usuario_ | _feat/backend-typescript_ | _sha_ | _#NN_ | _✅ / ❌_ |

---

## 7. Cambio adicional: colección `telemetry_signals` → `telemetry_raw`

El skeleton guardaba la telemetría en una colección llamada `telemetry_signals`, un nombre
que **no existe en el modelo de datos** (`02_Interaction_and_Data_Design.md` §2.1 solo
define `monitoring_sessions`, `bicycle_parking_lots`, `processed_telemetry_messages`,
`UserAccount`, `RegisteredBicycle`). `ADR-0004` sí nombra la "**telemetría cruda**" (una
colección Time Series, retención 30 días).

Para que la terminología trace con el ADR, se renombró a **`telemetry_raw`** (sigue siendo
una colección estándar en el skeleton; su migración a Time Series es trabajo futuro del
propio `ADR-0004`). Archivos tocados:

- `backend/src/infrastructure/repositories/telemetry-signal-repository.ts` (nombre de la colección).
- `infra/mongo/init-mongo.js` (`createCollection` + índices).
- `README.md` (comentario de `init-mongo.js`).

> ⚠️ `init-mongo.js` solo se ejecuta cuando el volumen de Mongo está vacío. Para aplicar el
> rename hay que recrear el volumen (borra los datos de demo, aceptable en el skeleton):
> ```bash
> docker compose stop backend mongodb && docker compose rm -f backend mongodb
> docker volume rm biciparqueadero_telemetrico_mongo_data
> docker compose up -d mongodb backend
> # Verificar: db.getCollectionNames() -> [ processed_telemetry_messages, telemetry_raw ]
> ```

---

## 8. Estado de coherencia con ADR-0010 (cerrado)

Con este trabajo los **tres paquetes** quedan en TypeScript (frontend ya lo estaba; edge y
backend migrados) y se cerraron las desviaciones menores de estructura:

- ✅ `backend/core/ports/` creado (faltaba respecto a ADR-0003 / ADR-0010 §2).
- ✅ Colección renombrada a `telemetry_raw` (traza con ADR-0004).
- ✅ Frontend reestructurado a `src/api/` + `src/components/` y `Dockerfile` (no `.dev`) —
  ver `docs/progreso/frontend/01-coherencia-frontend-typescript.md`.

No queda deuda técnica conocida de la migración.
```


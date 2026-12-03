# Progreso MQTT — Migración del `edge-node` a TypeScript

> **Objetivo del documento:** explicar, paso a paso, el cambio ya realizado sobre el
> `edge-node` (de JavaScript a TypeScript) y dar a un compañero las instrucciones para
> **reproducir el mismo cambio por su cuenta en una rama nueva creada desde `main`**,
> subirlo y abrir el Pull Request a su nombre.

| | |
|---|---|
| **Equipo** | G6IS (Team 6) |
| **Alcance** | Paquete `edge-node/` (simulador del nodo de borde) |
| **Decisión que lo motiva** | `ADR-0010` — TypeScript unificado en `backend`, `frontend` y `edge-node` |
| **Rama donde se hizo originalmente** | `fix/TypeScript-rebase` |
| **Base** | `main` (commit `893f9e9` al momento de escribir esto) |
| **Estado del flujo tras el cambio** | ✅ edge publica por MQTT → backend ingiere → MongoDB → API responde |

---

## 1. Contexto: por qué este cambio

`ADR-0010` (Aceptado) establece **TypeScript como lenguaje unificado** para los tres
paquetes de software (`backend`, `frontend`, `edge-node`) y dibuja en su §2 la estructura
de carpetas esperada, que incluye `edge-node/tsconfig.json` y `edge-publisher.ts`.

El walking skeleton tenía el `edge-node` en JavaScript (`edge-publisher.js`, sin
`tsconfig.json`). Esta migración lo alinea con el ADR **sin cambiar el comportamiento**:
el simulador sigue publicando el mismo contrato de telemetría (`ADR-0003`) en el mismo
tópico (`bikeguardian/v1/nodes/{nodeId}/telemetry`).

Es una migración de riesgo bajo (un solo archivo, una sola dependencia) y por eso se hizo
primero, antes que el backend.

---

## 2. Qué cambió exactamente

### 2.1 Archivos

| Acción | Archivo | Detalle |
|---|---|---|
| ➕ Nuevo | `edge-node/src/edge-publisher.ts` | Reemplaza al `.js`. Añade tipos: interfaces `NodeHealth` y `NodeTelemetryPayload`, tipado de `MqttClient`, y firmas `publish(): void` / `stop(): void`. La lógica es idéntica a la del `.js` original. |
| ➕ Nuevo | `edge-node/tsconfig.json` | `strict: true`, `target ES2022`, `module ESNext`, `moduleResolution bundler`, `types: ["node"]`, `noEmit: true`. Exigido por `ADR-0010` §2. |
| ✏️ Modificado | `edge-node/package.json` | `main` → `src/edge-publisher.ts`; scripts `start`/`dev` pasan a usar `tsx`; nuevo script `typecheck`; `devDependencies`: `tsx`, `typescript`, `@types/node`. |
| ❌ Eliminado | `edge-node/src/edge-publisher.js` | Sustituido por el `.ts`. |
| ❌ Eliminado | `edge-node/package-lock.json` | Quedó obsoleto al cambiar las dependencias; se regenera solo al instalar. |

> El `edge-node/Dockerfile` **no se tocó**: ya hacía `npm install` + `COPY . .` + `npm start`,
> así que recoge `tsx` y el nuevo `.ts` automáticamente.

### 2.2 Cómo se ejecuta ahora

Antes: `node src/edge-publisher.js`.
Ahora: `tsx src/edge-publisher.ts` (sin paso de build; `tsx` transpila al vuelo, igual que
el `node --watch` del backend en modo dev del skeleton).

---

## 3. Verificación que se hizo (lo mismo que debes repetir tú)

Con el stack ya levantado (`docker compose up -d`), el cambio se validó así:

```bash
# 1) Reconstruir y reiniciar SOLO el edge-node
docker compose up -d --build edge-node

# 2) Confirmar que arranca con tsx y publica
docker compose logs --tail=12 edge-node
#   -> "[edge-sim] Publicada señal <uuid>" repetido cada 5 s

# 3) Confirmar que el backend SIGUE ingiriendo (flujo end-to-end intacto)
#    (puerto 3000 si no tienes .env; 6000 si copiaste .env.example a .env)
curl http://localhost:3000/api/v1/signals?limit=2
#   -> señales recientes de node_ing_401 con observedAt actual

# 4) Type-check dentro del contenedor (debe salir sin errores, exit 0)
docker compose exec -T edge-node npx tsc --noEmit
```

Resultado esperado: logs publicando, API devolviendo señales frescas y `tsc` con exit 0.

---

## 4. Instrucciones para el compañero: reproducir el cambio en TU rama

> Importante: estas instrucciones son para que **tú** apliques el mismo cambio por tu
> cuenta, lo subas y abras el PR a tu nombre, partiendo de `main`.

### Paso 0 — Prepara tu repositorio local

```bash
# Ubícate en el repo y asegúrate de tener main actualizado
git checkout main
git pull origin main
```

### Paso 1 — Crea una rama nueva desde `main`

Usa un nombre con convención `kebab-case` (ADR-0010). Ejemplo:

```bash
git checkout -b feat/edge-node-typescript
```

(Elige el nombre que prefieras; evita reutilizar `fix/TypeScript-rebase`, que es la rama
donde se hizo el trabajo original.)

### Paso 2 — Aplica los mismos cambios de archivos

Tienes dos opciones. **Haz una sola**, no las dos.

**Opción A — Rehacerlos a mano (recomendada para que entiendas el cambio):**

1. Crea `edge-node/src/edge-publisher.ts` con el contenido tipado (ver §2.1; la fuente de
   verdad es el archivo real en la rama `fix/TypeScript-rebase`).
2. Crea `edge-node/tsconfig.json`.
3. Edita `edge-node/package.json` (scripts con `tsx` + devDependencies).
4. Borra `edge-node/src/edge-publisher.js` y `edge-node/package-lock.json`:
   ```bash
   git rm edge-node/src/edge-publisher.js edge-node/package-lock.json
   ```

**Opción B — Traer solo los archivos del `edge-node` desde la rama ya hecha:**

```bash
# Trae el estado del directorio edge-node tal como quedó en la rama original
git checkout fix/TypeScript-rebase -- edge-node/
# Asegura que el .js y el lock viejos queden eliminados en tu rama
git rm --ignore-unmatch edge-node/src/edge-publisher.js edge-node/package-lock.json
```

> Nota: `git cherry-pick` no aplica aquí porque en la rama original los cambios **aún no
> estaban commiteados** cuando se escribió esta guía; por eso se traen por archivo.

### Paso 3 — Verifica localmente (igual que la §3)

```bash
docker compose up -d --build edge-node
docker compose logs --tail=12 edge-node
docker compose exec -T edge-node npx tsc --noEmit   # exit 0
curl http://localhost:3000/api/v1/signals?limit=2    # señales frescas
```

Si todo sale bien, continúa. Si falla el type-check o no publica, revisa que no haya
quedado el `.js` viejo ni el `package-lock.json` obsoleto.

### Paso 4 — Commit

```bash
git add edge-node/
git status            # confirma: +.ts +tsconfig.json ~package.json -js -lock
git commit -m "feat(edge-node): migrar simulador a TypeScript (ADR-0010)"
```

> **Alcance de este PR:** SOLO `edge-node/`. No toca `README.md`, `docker-compose.yml`,
> `infra/` ni `docs/` — esos archivos pertenecen a los PR de backend y frontend (ver el
> reparto en §7). Así los tres PR no se solapan.

### Paso 5 — Sube tu rama y abre el Pull Request

```bash
git push -u origin feat/edge-node-typescript
```

Luego, en GitHub (`sebas2404/biciparqueadero_telemetrico`):

1. Abre el PR con **base `main`** ← **compare `feat/edge-node-typescript`**.
2. Título sugerido: `feat(edge-node): migración a TypeScript (ADR-0010)`.
3. En la descripción enlaza este documento y `ADR-0010`, y pega la salida de la
   verificación (`tsc` exit 0, logs publicando).
4. Pide revisión al equipo.

### Paso 6 — Registra abajo que el cambio lo subiste tú

Completa la tabla de la §5 con tu usuario, tu rama y el enlace del PR.

---

## 5. Registro de quién subió el cambio

> Cada integrante que suba esta migración (o una equivalente) a su propia rama/PR
> anota aquí su registro.

| Fecha | Integrante (GitHub) | Rama creada desde `main` | Commit | PR | Verificación (`tsc` + publica) |
|---|---|---|---|---|---|
| 2026-11-30 | @frtobarn (trabajo original) | `fix/TypeScript-rebase` | _pendiente de commit_ | — | ✅ |
| _(completar)_ | _@usuario_ | _feat/edge-node-typescript_ | _sha_ | _#NN_ | _✅ / ❌_ |

---

## 6. Qué sigue

La migración del **`backend`** a TypeScript (más grande: Fastify + MQTT + MongoDB, 6
archivos `.js`) está documentada en
`docs/progreso/backend/01-migracion-backend-a-typescript.md`, y el reajuste del
**`frontend`** en `docs/progreso/frontend/01-coherencia-frontend-typescript.md`.

---

## 7. Reparto de archivos entre los tres PR (sin solapamiento)

Todo el trabajo de coherencia TypeScript se reparte en **tres PR**, cada uno a cargo de un
integrante. Juntos cubren el 100 % de los archivos cambiados **sin que dos PR toquen el
mismo archivo**. Esta tabla es la fuente de verdad del reparto; está replicada en los tres
documentos de progreso.

| PR | Rama sugerida | Archivos que incluye (`git add`) |
|---|---|---|
| **1 — edge-node** | `feat/edge-node-typescript` | `edge-node/` |
| **2 — backend + repositorio** | `feat/backend-typescript` | `backend/`, `infra/mongo/init-mongo.js`, `README.md`, `.gitignore`, `docs/progreso/`, y el borrado de `docs/resumen_de_clase_y_lista_de_tareas.md:Zone.Identifier` |
| **3 — frontend** | `refactor/frontend-estructura-adr0010` | `frontend/`, `docker-compose.yml` |

> **Por qué así:** `README.md` lo tocaron los tres cambios (stack + árbol), así que se le
> asigna **un único dueño** (PR backend) para evitar conflictos. `docker-compose.yml` solo
> cambió por el rename `Dockerfile.dev`→`Dockerfile` (cosa del frontend), así que va al PR
> frontend. Los archivos que no pertenecen a ningún paquete (`.gitignore`, `docs/progreso/`,
> el `Zone.Identifier`) se agrupan en el PR backend como "repositorio".
>
> **Orden de merge recomendado:** 1 (edge) → 2 (backend) → 3 (frontend). El PR 3 ajusta una
> línea de `docker-compose.yml`; si se mergea antes que el 2, no hay conflicto porque tocan
> archivos distintos.

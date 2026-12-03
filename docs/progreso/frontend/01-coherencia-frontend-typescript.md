# Progreso Frontend — Coherencia de estructura con ADR-0010

> **Objetivo del documento:** explicar el reajuste de estructura del `frontend` (ya estaba
> en TypeScript) para cumplir la estructura de carpetas de `ADR-0010` §2, y dar a un
> compañero las instrucciones para **reproducirlo en una rama nueva creada desde `main`**,
> subirlo y abrir el Pull Request a su nombre.

| | |
|---|---|
| **Equipo** | G6IS (Team 6) |
| **Alcance** | Paquete `frontend/` (React 19 + Vite + TypeScript) |
| **Decisiones que lo motivan** | `ADR-0010` §2 (estructura `src/{api/, components/, App.tsx}`, `Dockerfile`), `ADR-0002` (React PWA) |
| **Rama donde se hizo originalmente** | `fix/TypeScript-rebase` |
| **Base** | `main` (commit `893f9e9` al momento de escribir esto) |
| **Estado del flujo tras el cambio** | ✅ Vite sirve la PWA, proxy `/api` → backend, `tsc` exit 0 |

---

## 1. Contexto: por qué este cambio

El `frontend` **ya estaba en TypeScript** (no fue una migración de lenguaje). Lo que no
cumplía era la **estructura de carpetas** que `ADR-0010` §2 dibuja para el frontend:

```text
frontend/
├── Dockerfile          # (el skeleton tenía Dockerfile.dev)
└── src/
    ├── api/            # (el skeleton tenía api.ts como archivo suelto)
    ├── components/     # (no existía; todo vivía inline en App.tsx)
    └── App.tsx
```

Dejarlo así era deuda técnica: una desviación silenciosa del ADR de convenciones.

---

## 2. Qué cambió exactamente

| Acción | Antes | Ahora | Detalle |
|---|---|---|---|
| 📁 Carpeta `api/` | `src/api.ts` | `src/api/index.ts` | Mismo contenido (tipos + funciones `fetchHealth`, `fetchSignals`, `createSignal`, `clearSignals`). Solo cambió la ruta de import a `./api/index.ts`. |
| 📁 Carpeta `components/` | (no existía) | `src/components/*.tsx` | Se extrajo la UI que estaba inline en `App.tsx` a **tres componentes reales** (no una carpeta vacía): `SystemStatusPanel.tsx`, `WriteSignalForm.tsx`, `SignalsTable.tsx`. Nombres en `PascalCase` (ADR-0010 §1). |
| ✏️ `App.tsx` | ~140 líneas con todo el JSX inline | ~80 líneas | Mantiene el estado y los handlers; ahora **compone** los tres componentes y les pasa props tipadas. |
| 🔁 Rename | `Dockerfile.dev` | `Dockerfile` | `ADR-0010` §2 lista `Dockerfile`. Se actualizó la referencia en `docker-compose.yml` (`dockerfile: Dockerfile`). El `docker-compose.prod.yml` no la referenciaba (reutiliza la imagen base). |

> La lógica de la app no cambió: mismos estados, mismo refresco cada 3 s, mismos endpoints.
> Es una refactorización de estructura, verificable porque la UI y el flujo siguen iguales.

### Estructura resultante

```text
frontend/src/
├── api/
│   └── index.ts                 # único módulo que habla con la API
├── components/
│   ├── SystemStatusPanel.tsx    # estado de API + BD
│   ├── WriteSignalForm.tsx      # escribir / borrar señales
│   └── SignalsTable.tsx         # tabla de señales del edge
├── App.tsx                      # compone los paneles
├── main.tsx
└── styles.css
```

---

## 3. Verificación que se hizo (lo mismo que debes repetir tú)

```bash
# 1) Reconstruir el frontend (nuevo nombre de Dockerfile + estructura)
docker compose up -d --build frontend

# 2) Vite debe quedar "ready" sin errores
docker compose logs --tail=10 frontend

# 3) Type-check (exit 0)
docker compose exec -T frontend npx tsc --noEmit

# 4) La PWA carga y el proxy /api funciona
curl http://localhost:5173/                      # sirve index.html (/src/main.tsx)
curl http://localhost:5173/api/v1/health         # {"status":"ok","database":"up",...}
```

Resultado esperado (ya comprobado en `fix/TypeScript-rebase`): Vite ready, `tsc` exit 0,
`App.tsx` importando `./api/index.ts` y los tres `./components/*.tsx`, proxy respondiendo.

---

## 4. Instrucciones para el compañero: reproducir el cambio en TU rama

### Paso 0 — Prepara tu repo

```bash
git checkout main
git pull origin main
```

### Paso 1 — Crea una rama nueva desde `main` (kebab-case, ADR-0010)

```bash
git checkout -b refactor/frontend-estructura-adr0010
```

> **Alcance de este PR (ver reparto completo en el doc del edge-node, §7):** el paquete
> `frontend/` **y** `docker-compose.yml` (solo cambia la línea `dockerfile: Dockerfile`).
> **No** toca `edge-node/`, `backend/`, `infra/`, `README.md`, `.gitignore` ni `docs/` —
> esos pertenecen a los otros dos PR.

### Paso 2 — Aplica los cambios. **Haz UNA sola** opción.

**Opción A — Traer los archivos desde la rama ya hecha (rápida):**

```bash
git checkout fix/TypeScript-rebase -- frontend/ docker-compose.yml
# Asegura que el api.ts suelto y el Dockerfile.dev queden fuera de tu rama
git rm --ignore-unmatch frontend/src/api.ts frontend/Dockerfile.dev
```

**Opción B — Rehacerlo a mano** siguiendo §2 (mover `api.ts`→`api/index.ts`, extraer los
tres componentes, aligerar `App.tsx`, renombrar el Dockerfile y ajustar `docker-compose.yml`).

### Paso 3 — Verifica localmente (igual que §3)

### Paso 4 — Commit

```bash
git add frontend/ docker-compose.yml
git status   # +api/, +components/, ~App.tsx, -api.ts, +Dockerfile, -Dockerfile.dev,
             # ~docker-compose.yml (dockerfile: Dockerfile)
git commit -m "refactor(frontend): estructura src/{api,components} y Dockerfile (ADR-0010)"
```

### Paso 5 — Sube y abre el PR

```bash
git push -u origin refactor/frontend-estructura-adr0010
```

PR con **base `main`** ← **compare `refactor/frontend-estructura-adr0010`** en
`sebas2404/biciparqueadero_telemetrico`. Enlaza este documento y `ADR-0010`.

### Paso 6 — Registra abajo que lo subiste tú (§5).

---

## 5. Registro de quién subió el cambio

| Fecha | Integrante (GitHub) | Rama creada desde `main` | Commit | PR | Verificación (`tsc` + PWA) |
|---|---|---|---|---|---|
| 2026-11-30 | @frtobarn (trabajo original) | `fix/TypeScript-rebase` | _pendiente de commit_ | — | ✅ |
| _(completar)_ | _@usuario_ | _refactor/frontend-estructura-adr0010_ | _sha_ | _#NN_ | _✅ / ❌_ |

---

## 6. Estado final de coherencia

Con este cambio, el skeleton cumple `ADR-0010` de punta a punta:

- **TypeScript** en los tres paquetes (`edge-node`, `backend`, `frontend`).
- Estructura de carpetas alineada con el ADR en los tres (incluye `backend/core/ports/` y
  `frontend/src/{api/,components/}`).
- Nombres de `Dockerfile`, colección `telemetry_raw` (traza con `ADR-0004`) y convenciones
  de naming respetadas.

Documentos hermanos: `docs/progreso/mqtt/01-migracion-edge-node-a-typescript.md` y
`docs/progreso/backend/01-migracion-backend-a-typescript.md`.

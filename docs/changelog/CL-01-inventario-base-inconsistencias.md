# CL-01 — Inventario base de inconsistencias (línea de partida)

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 1 — Infraestructura de changelog + inventario base |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/changelog/README.md` — (creado)
- `docs/changelog/_template.md` — (creado)
- `docs/changelog/CL-01-inventario-base-inconsistencias.md` — (creado)

## Cambios
> Se establece la infraestructura de registro de cambios (`docs/changelog/`) y se documenta el estado inicial de la documentación como línea de base, antes de aplicar cualquier corrección.

## Razón
> La carpeta `docs/` arrastra inconsistencias por una migración incompleta: el diseño (Entregables 1 y 2) se escribió contra un set de documentos legacy en `delete/docs/` con un esquema de IDs distinto al de los requisitos activos y al de la matriz autoritativa.

## Referencia
> Diagnóstico aprobado por el equipo. Fuente de verdad: `docs/requirements/Requerimientos_Usuario_Bike_Guardian.xlsx` (3 hojas, exportadas a CSV).

## Inventario de inconsistencias detectadas (estado inicial)

### A. Organización de tareas (`docs/tasks/`)
1. `to_do.txt` declara entregado `docs/requirements/REQ_USER_003.md`, que no existe (el capstone es `REQ-USR-003.md`).
2. `to_do.txt` lista los ADR como `delete/docs/ADR-000X-...md`; esas rutas apuntan al respaldo histórico, no a `docs/decisions/`, y usan prefijo `ADR-` que los archivos activos no tienen.
3. Rutas con guiones vs. guiones bajos: `Oct15-Design-Activity-1-...` vs. carpeta real `Oct15_Design_Activity_1_...`.
4. Sección Oct21 (AI Challenge) vacía (sin plantilla ni entregable).

### B. Requisitos duplicados e IDs inconsistentes
5. **REQ-USR-002 duplicado:** `REQ-USR-002.md` ("Sincronizar la disponibilidad de espacios", HU-003) vs. `REQ_USER_002.md` ("Sincronización inmediata de cupos disponibles", UH-2, handles de GitHub, corchetes en el ID, comentario HOW TO USE).
6. Esquemas de ID mezclados: `REQ-USR-00X` (canónico) vs. `REQ_USER_002`/`[REQ-USR-002]` vs. `REQ-01` (alias del diseño, sin archivo activo).
7. `BR-01..BR-05` se redefinen localmente con significados distintos por archivo; el diseño los cita como registro global.

### C. El diseño referencia IDs inexistentes en el set activo (legacy de `delete/docs/`)
8. `RF-01..RF-15` y `RNF-01..RNF-14`: definidos solo en `delete/docs/requirements/REQ-01.md` (secciones 4.4 y 4.5), no en el set activo ni en la matriz.
9. `REQ-01` y `UH-2`: sin archivo en `docs/`; `UH-2` se usa ambiguamente (apunta a REQ-USR-002 en el Entregable 1 y a REQ-USR-003 en el Entregable 2). La matriz usa `HU-001..005`.
10. `ADR-0008-edge-observations-cloud-monitoring.md`: citado por el Entregable 1 en `docs/decisions/`, pero solo existe en `delete/docs/decisions/`.

### D. Estado de validación y huecos
11. REQ-USR-001 es Must-Have en la matriz, pero ambos diseños declaran "se descarta REQ-USR-001" (contradicción).
12. 15 stubs sin especificar: `REQ-USR-004..010`, `RNF-ORG-001..003`, `RNF-PRD-001..005` (plantilla "BORRADOR PARA VALIDACIÓN", sin tabla de metadatos).
13. Mismatch de prefijo de ADR: archivos activos `000X-...md` vs. referencias del diseño `ADR-000X-...md`. ADR-0002 y ADR-0005 en estado "Propuesto" tratados como decididos.
14. Desfase de firma: el contrato del Entregable 2 §3-§4 refina `processValidated` de `void` a `ObservationProcessingSummary` y afirma haber actualizado el Entregable 1, pero el diagrama de clases del Entregable 1 sigue declarando `void`.

## Estado antes → después
> **Antes:** sin registro de cambios; inconsistencias dispersas sin inventariar.
> **Después:** infraestructura `docs/changelog/` creada; inventario completo documentado como línea de base para las tareas CL-02..CL-13.

# CL-13 — Corregir to_do.txt + anotar stubs restantes + auditoría final

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 13 — Corregir to_do.txt + anotar stubs + auditoría final |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/tasks/to_do.txt` — (modificado)
- `docs/requirements/REQ-USR-006.md` — (modificado: anotado como stub)
- `docs/requirements/REQ-USR-007.md` — (modificado: anotado como stub)
- `docs/requirements/REQ-USR-009.md` — (modificado: anotado como stub)
- `docs/requirements/REQ-USR-010.md` — (modificado: anotado como stub)
- `docs/changelog/README.md` — (actualizado: índice)

## Cambios
> **(a) `to_do.txt`:**
> - `REQ_USER_003.md` → `REQ-USR-003.md`; `REQ_USER_002.md` → `REQ-USR-002.md` (consolidado).
> - Rutas `delete/docs/...` aclaradas como **respaldo histórico** (nota al inicio; no borrar).
> - Rutas de ADR corregidas a `docs/decisions/000X-...md` (sin prefijo); añadidos 0008 y 0009.
> - Carpeta `Oct15-Design-Activity-1-...` → `Oct15_Design_Activity_1_...` (guiones bajos).
> - Completada la sección Oct21 (AI Challenge) con su plantilla (`Class15_AI_Decision_Log_Template.md`) y los entregables requeridos (Parte A, Parte B, reflexión 150-250 palabras).
> - Añadido un resumen del trabajo de reconciliación con remisión a `docs/changelog/`.
>
> **(b) Stubs restantes anotados:** `REQ-USR-006`, `REQ-USR-007` (Should), `REQ-USR-009`, `REQ-USR-010` (Could) ahora llevan un encabezado **"STUB — Pendiente de especificación"** con su prioridad MoSCoW, su `HU-001` y remisión a la matriz; títulos alineados a la matriz. Eliminado el badge "BORRADOR".
>
> **(c) Auditoría cruzada final** (resultados):
> - `\bRF-\d` / `\bRNF-\d\d\b` / `\bREQ-01\b` / `\bUH-2\b` / `REQ_USER_` en cuerpos de diseño y requisitos: **sin referencias vivas**. Quedan solo: la instrucción de la plantilla `Requirement_Template.md` (ejemplo "REQ-01.md", upstream), la nota de consolidación de `REQ-USR-002.md` y la anotación de "origen histórico" de `REQ-USR-003.md` (ambas intencionales).
> - `docs/decisions/ADR-000X-...` como ruta viva en diseño: **0** (el diseño ahora cita `docs/decisions/0008-...` y `0009-...`, que existen).
> - `BORRADOR PARA VALIDACIÓN` en `docs/requirements/`: **0**.
> - ADR en `docs/decisions/`: `0001`..`0009`, todos sin prefijo `ADR-`.
> - Firma `processValidated(...) ObservationProcessingSummary` consistente en diagrama de clases, tabla de responsabilidades, pseudocódigo (Entregable 1) y contrato (Entregable 2).

## Razón
> Cerrar la reconciliación: dejar `to_do.txt` fiel al estado real, marcar explícitamente los requisitos aún no especificados y verificar que no quedan referencias colgantes ni rutas inexistentes en el set activo.

## Referencia
> Matriz `Requerimientos_Usuario_Bike_Guardian.xlsx`. Descripción de la actividad Oct21 (`Oct21_AI_Assisted_Engineering_Challenge.txt`). Decisiones aprobadas Nº 5, 6.

## Estado antes → después
> **Antes:** `to_do.txt` con nombres/rutas incorrectos y Oct21 vacío; 4 stubs con badge "BORRADOR" sin marca de pendiente; referencias legacy dispersas.
> **Después:** `to_do.txt` fiel al estado real (incluida la sección Oct21); REQ-USR-006/007/009/010 anotados como stubs con prioridad; auditoría cruzada sin referencias vivas colgantes. Reconciliación documental completa (CL-01..CL-13).

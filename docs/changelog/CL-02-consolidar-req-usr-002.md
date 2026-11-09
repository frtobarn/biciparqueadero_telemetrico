# CL-02 — Consolidar REQ-USR-002 (eliminar duplicado, alinear a la matriz)

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 2 — Consolidar REQ-USR-002 |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/REQ-USR-002.md` — (modificado: reescrito como canónico)
- `docs/requirements/REQ_USER_002.md` — (eliminado)
- `docs/requirements/REQ_USER_002.mdZone.Identifier` — (eliminado)

## Cambios
> Se dejó un único archivo canónico `REQ-USR-002.md` con el título de la matriz **"Sincronización inmediata de cupos disponibles"**. Se fusionó el contenido valioso del antiguo duplicado `REQ_USER_002.md`: la fórmula de disponibilidad `max(0, Capacidad - Ocupación)` (BR-01), el estado "Lleno / 100 %" (BR-02), la consistencia mapa↔lista (BR-03), la restricción de privacidad Ley 1581 (→ `RNF-ORG-001`), la condición de carrera en horas pico y los escenarios de borde. Se incorporaron además BR-04 (sin duplicidad) y BR-05 (tratamiento de anomalías). Se eliminó el comentario `HOW TO USE THIS TEMPLATE` y los corchetes del ID. Se eliminaron el duplicado y su `Zone.Identifier`.

## Razón
> Existían dos archivos compitiendo por el mismo ID REQ-USR-002: `REQ-USR-002.md` ("Sincronizar la disponibilidad de espacios", HU-003) y `REQ_USER_002.md` ("Sincronización inmediata de cupos disponibles", UH-2, con handles de GitHub y el ID entre corchetes). La matriz confirma el título del segundo, pero el primero tiene el nombre de archivo que respeta la convención activa.

## Referencia
> Matriz `Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-002 (Prioridad 1 - Crítica / Must Have). Decisión aprobada Nº 2 y Nº 3.

## Estado antes → después
> **Antes:** dos archivos (`REQ-USR-002.md` con título legacy + `REQ_USER_002.md` duplicado con esquema UH-2), títulos y linaje contradictorios.
> **Después:** un único `REQ-USR-002.md` canónico, título alineado a la matriz, `Linked User Story: HU-003`, IDs de dependencia coherentes (`REQ-USR-003/004/005/008`, `RNF-PRD-002/004`, `RNF-ORG-001`). Búsqueda de archivos `*REQ_USER*` en `docs/requirements/` = 0.

# CL-11 — Completar REQ-USR-005 (Detección y conciliación de anomalías en accesos)

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 11 — Completar REQ-USR-005 |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/REQ-USR-005.md` — (modificado: reescrito completo)

## Cambios
> Reescrito el stub completo con la plantilla estándar: metadatos (HU-004), título de matriz ("Detección y conciliación de anomalías en accesos"), overview, contexto (BR-01 salida sin ingreso, BR-02 error de lectura sin falsa alarma, BR-03 conciliación del cupo), prioridad Must, tres criterios de aceptación concretos de la matriz, caso de uso con diagrama Mermaid (flujo principal + alternativo A1 fallo de lector + excepción E1), trazabilidad al diseño (`ParkingAvailabilityService.reconcileCapacity()`, `ADMIN_UI`) y quality gate honesto. Eliminado el badge "BORRADOR".

## Razón
> El diseño atribuye la conciliación de anomalías a `PARKING`/`ADMIN_UI` y la clasificación de fallos a `TELEMETRY`/`MONITOR`, pero el requisito estaba como stub.

## Referencia
> Matriz, hoja 1, fila REQ-USR-005. `HU-004`. Dependencias `REQ-USR-002`, `REQ-USR-003`, `RNF-PRD-003`. "Caos sociotécnico" de HU-004 (diferencia ocupación física vs. registro digital). Decisión aprobada Nº 6 (alcance b).

## Estado antes → después
> **Antes:** stub "BORRADOR" con criterios placeholder.
> **Después:** requisito completamente especificado, trazado a la matriz y coherente con la conciliación modelada en el diseño.

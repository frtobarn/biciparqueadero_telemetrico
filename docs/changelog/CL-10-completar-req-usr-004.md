# CL-10 — Completar REQ-USR-004 (Finalización de estadía y salida autorizada)

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 10 — Completar REQ-USR-004 |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/REQ-USR-004.md` — (modificado: reescrito completo)

## Cambios
> Se reescribió el stub completo con la plantilla estándar: tabla de metadatos (Status/Team/Date/HU-002), título de matriz ("Finalización de estadía y salida autorizada"), overview, contexto (BR-01..BR-03, constraints, dependencias), prioridad Must argumentada, tres criterios de aceptación concretos basados en los 3 criterios de la matriz (cierre exitoso, liberación de cupo, cierre sin sesión activa), caso de uso con diagrama Mermaid (flujo principal + alternativo A1 + excepciones E1/E2 visualmente distintos), trazabilidad al diseño (`stop()`, `MONITORING_FINISHED`, Diagrama de Secuencia 1.1 Fase 3) y quality gate honesto. Se eliminó el badge "BORRADOR".

## Razón
> El diseño construye el cierre de custodia sobre `REQ-USR-004` (operación `stop()`, estado `MONITORING_FINISHED`), pero el requisito estaba como stub sin especificar.

## Referencia
> Matriz, hoja 1, fila REQ-USR-004. `HU-002`. Dependencias `REQ-USR-003`, `REQ-USR-002`, `RNF-PRD-003`. Decisión aprobada Nº 6 (alcance b).

## Estado antes → después
> **Antes:** stub "BORRADOR" con criterios de aceptación placeholder y flujo genérico.
> **Después:** requisito completamente especificado, trazado a la matriz y coherente con el flujo de cierre del diseño (Entregable 2, Fase 3).

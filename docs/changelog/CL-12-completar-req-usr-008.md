# CL-12 — Completar REQ-USR-008 (Administración de biciparqueaderos y capacidades)

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 12 — Completar REQ-USR-008 |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/REQ-USR-008.md` — (modificado: reescrito completo)

## Cambios
> Reescrito el stub completo con la plantilla estándar: metadatos (HU-005), título de matriz ("Administración de biciparqueaderos y capacidades"), overview, contexto (BR-01 alta, BR-02 ajuste de capacidad respetando ocupación, BR-03 deshabilitación excluye de recomendaciones), prioridad Should argumentada, tres criterios de aceptación concretos de la matriz, caso de uso con diagrama Mermaid (flujo principal + alternativo A1 deshabilitar + excepción E1 reducción por debajo de ocupación), cobertura del "caos sociotécnico" de HU-005 (reducir capacidad con bicicletas presentes), trazabilidad al diseño (`ParkingAvailabilityService.reconcileCapacity()`, `BicycleParkingLot`, `ADMIN_UI`) y quality gate honesto. Eliminado el badge "BORRADOR".

## Razón
> El diseño construye `ADMIN_UI`/`PARKING` sobre `REQ-USR-008` (incluida la operación `reconcileCapacity()`), pero el requisito estaba como stub.

## Referencia
> Matriz, hoja 1, fila REQ-USR-008. `HU-005` y su "caos sociotécnico". Dependencias `REQ-USR-002`, `REQ-USR-006`/`007`, `RNF-ORG-003`. Decisión aprobada Nº 6 (alcance b).

## Estado antes → después
> **Antes:** stub "BORRADOR" con criterios placeholder.
> **Después:** requisito completamente especificado, trazado a la matriz y coherente con la gestión de capacidades modelada en el diseño.

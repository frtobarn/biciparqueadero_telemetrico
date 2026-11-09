# Registro de Cambios — Reconciliación Documental BikeGuardian

Este directorio contiene el registro de cambios (changelog) del trabajo de **reconciliación documental** del proyecto BikeGuardian / Biciparqueadero Telemétrico (Team 6).

## Propósito
La carpeta `docs/` arrastraba inconsistencias por una migración incompleta: el diseño se escribió contra documentos legacy (`delete/docs/`) con un esquema de IDs distinto al de los requisitos activos y al de la **matriz autoritativa** (`docs/requirements/Requerimientos_Usuario_Bike_Guardian.xlsx`). Estos registros documentan cada corrección aplicada para dejar la documentación coherente y trazable de cara a la Entrega Final.

## Fuente de verdad
`docs/requirements/Requerimientos_Usuario_Bike_Guardian.xlsx` (exportada a 3 CSV en `docs/requirements/`): 18 requisitos (10 funcionales `REQ-USR-001..010` + 8 no funcionales `RNF-PRD-001..005`, `RNF-ORG-001..003`). La matriz manda sobre cualquier otro artefacto.

## Convención
Un registro Markdown por tarea (`CL-XX-...md`), basado en `_template.md`. Cada registro documenta: Fecha, Tarea, Archivos tocados, Cambios, Razón, Referencia (matriz/ADR) y Estado antes→después.

## Índice de registros

| ID | Tarea | Descripción | Estado |
|---|---|---|---|
| [CL-01](CL-01-inventario-base-inconsistencias.md) | 1 | Infraestructura de changelog + inventario base de inconsistencias | Completado |
| [CL-02](CL-02-consolidar-req-usr-002.md) | 2 | Consolidar REQ-USR-002 (eliminar duplicado, alinear a la matriz) | Completado |
| [CL-03](CL-03-alinear-req-usr-003.md) | 3 | Alinear título/metadatos de REQ-USR-003 | Completado |
| [CL-04](CL-04-adr-0008-y-0009.md) | 4 | Traer ADR-0008 + crear ADR-0009 (diferir REQ-USR-001) | Completado |
| [CL-05](CL-05-req-usr-001-diferido.md) | 5 | Anotar REQ-USR-001 diferido en requisito e historias | Completado |
| [CL-06](CL-06-reescribir-ids-diseno-01.md) | 6 | Reescribir IDs del Entregable 1 de diseño (incluye mapeo RF/RNF→matriz) | Completado |
| [CL-07](CL-07-reescribir-ids-diseno-02.md) | 7 | Reescribir IDs del Entregable 2 de diseño | Completado |
| [CL-08](CL-08-firma-processvalidated.md) | 8 | Resolver desfase de firma `processValidated` (void→ObservationProcessingSummary) | Completado |
| [CL-09](CL-09-completar-rnf.md) | 9 | Completar los 8 RNF desde la matriz | Completado |
| [CL-10](CL-10-completar-req-usr-004.md) | 10 | Completar REQ-USR-004 | Completado |
| [CL-11](CL-11-completar-req-usr-005.md) | 11 | Completar REQ-USR-005 | Completado |
| [CL-12](CL-12-completar-req-usr-008.md) | 12 | Completar REQ-USR-008 | Completado |
| [CL-13](CL-13-to-do-stubs-auditoria.md) | 13 | Corregir to_do.txt + anotar stubs restantes + auditoría final | Completado |

## Fuera de alcance
- Implementación de código (este trabajo es solo documental).
- Portería / REQ-USR-001 (diferido, ver ADR-0009).
- Desarrollo de REQ-USR-006/007/009/010 (quedan como stubs anotados Should/Could).
- Edición del contenido histórico de fondo de los ADR 0001-0007 (inmutables).

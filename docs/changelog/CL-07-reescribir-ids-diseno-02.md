# CL-07 — Reescribir los IDs del Entregable 2 de diseño a los IDs de la matriz

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 7 — Reescribir IDs del Entregable 2 de diseño |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/design/02_Interaction_and_Data_Design.md` — (modificado)

## Cambios
> Se reemplazaron todas las referencias legacy (`RF-01..RF-15`, `RNF-01..RNF-14`, `REQ-01`, `UH-2`, "Escenario 7/8 de REQ-01", "Open Question 7 de REQ-01") por los IDs del esquema de la matriz, reutilizando el mapeo de CL-06:
> - Línea `Inputs` y título del Caso de Uso 1.1 → "Alerta temprana por retiro o ausencia no autorizada" (`REQ-USR-003` y `REQ-USR-004`).
> - Etiquetas `alt`/`else`/`opt` del diagrama de secuencia 1.1 y la tabla paso-mensaje → `REQ-USR-003` BR-01/BR-02/BR-04, `RNF-PRD-003`, y los Escenarios 2/5/6/7 de `REQ-USR-003`.
> - Tabla de datos §2.1 y §2.4 (reglas/invariantes) → `REQ-USR-003` BR-01..BR-04, `RNF-PRD-003`, `RNF-ORG-001/002`.
> - Contrato §3 (postcondiciones, resultados de falla) y tabla de ejemplos verificables §3 → IDs de la matriz.
> - Open Questions §5 → referencias a `REQ-USR-003` en lugar de `REQ-01`.
> Las tablas de trazabilidad paso-mensaje se conservaron intactas salvo los IDs. "Al haberse descartado REQ-USR-001" → "dado que REQ-USR-001 queda diferido (`ADR-0009`)".

## Razón
> El Entregable 2 compartía el mismo origen legacy que el Entregable 1 (`delete/docs/`), con las mismas referencias colgantes `RF-xx`/`RNF-xx`/`REQ-01`/`UH-2`.

## Referencia
> Mapeo RF/RNF→matriz de CL-06. Matriz `Requerimientos_Usuario_Bike_Guardian.xlsx`. `ADR-0009`. Decisión aprobada Nº 1a.

## Estado antes → después
> **Antes:** el Entregable 2 citaba `RF-xx`/`RNF-xx`/`REQ-01`/`UH-2` y escenarios "7/8 de REQ-01".
> **Después:** búsqueda de `RF-\d`, `RNF-\d\d`, `REQ-01`, `UH-2`, `ADR-000X-` en el archivo = 0. Secuencia, modelo de datos y contrato citan los mismos IDs vigentes.

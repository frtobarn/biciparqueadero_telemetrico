# CL-03 — Alinear título y metadatos de REQ-USR-003 a la matriz

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 3 — Alinear título/metadatos de REQ-USR-003 |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/REQ-USR-003.md` — (modificado)

## Cambios
> - Título cambiado de "Supervisión de presencia de la bicicleta y alerta por posible ausencia no autorizada" a **"Alerta temprana por retiro o ausencia no autorizada"** (título canónico de la matriz).
> - Añadida nota de encabezado indicando que es el requisito capstone y que absorbe el inicio/cierre de custodia por el diferimiento de `REQ-USR-001` (`ADR-0009`).
> - `Source / Evidence` reconciliado para apuntar a la matriz (fila REQ-USR-003) y a `HU-002`; las referencias legacy `REQ-01 / UH-2` se conservan únicamente como anotación de "origen histórico", no como IDs vivos.
> - `Backward` de trazabilidad reescrito para citar la matriz y `HU-002` en lugar de "cliente simulado (REQ-01 / UH-2)".
> - Se conservaron intactos los 7 escenarios de criterios de aceptación.

## Razón
> El archivo usaba un título distinto al de la matriz y citaba como fuente los IDs legacy `REQ-01 / UH-2`, que no existen en el set activo y crean ambigüedad (UH-2 se usaba también para REQ-USR-002).

## Referencia
> Matriz `Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-003. Decisión aprobada Nº 3 y Nº 4 (diferimiento REQ-USR-001 → ADR-0009).

## Estado antes → después
> **Antes:** título legacy; fuente citada como "REQ-01 / UH-2" (IDs sin archivo activo).
> **Después:** título de matriz; fuente = matriz + `HU-002`; `REQ-01/UH-2` solo como nota de origen histórico. Sin IDs legacy vivos en el archivo.

# CL-06 — Reescribir los IDs del Entregable 1 de diseño a los IDs de la matriz

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 6 — Reescribir IDs del Entregable 1 de diseño |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/design/01_Architectural_and_Detailed_Design.md` — (modificado)

## Cambios
> Se reemplazaron todas las referencias a IDs legacy (`RF-01..RF-15`, `RNF-01..RNF-14`, `REQ-01`, `UH-2`) por los IDs del esquema vigente de la matriz (`REQ-USR-002/003/004`, `RNF-PRD-00x`, `RNF-ORG-00x`, `HU-002/003`). Se corrigió la línea `Inputs` (ADR `0001` a `0009`, sin "a ADR-0008"), la cita del ADR de la Decisión A (`docs/decisions/ADR-0008-...` → `docs/decisions/0008-...`) y se añadió la referencia a `0009-req-usr-001-fuera-de-alcance.md`. Se reemplazó "Al descartarse REQ-USR-001" por "Dado que REQ-USR-001 queda diferido (`ADR-0009`)". Las `BR-xx` locales de cada requisito se conservaron pero cualificadas con el requisito propietario (p. ej. `REQ-USR-003` BR-01) para eliminar ambigüedad. Las referencias a "Escenario 7/8 de REQ-01" se remapearon a los escenarios de `REQ-USR-003`. No se re-importaron las tablas RF/RNF legacy (decisión Nº 1a).

## Razón
> El Entregable 1 se escribió contra el set legacy `delete/docs/REQ-01.md`, cuyos IDs `RF-xx`/`RNF-xx` no existen en el set activo ni en la matriz, dejando referencias colgantes. También citaba un ADR-0008 con ruta/prefijo inexistentes y declaraba REQ-USR-001 "descartado" sin registro.

## Referencia
> Matriz `Requerimientos_Usuario_Bike_Guardian.xlsx` (hojas 1 y 2). `ADR-0008`, `ADR-0009`. Decisiones aprobadas Nº 1a, 4, 5.

## Tabla de mapeo RF/RNF legacy → esquema de la matriz
> Equivalencias usadas al reescribir (origen: `delete/docs/requirements/REQ-01.md`, secciones 4.4 y 4.5).

### Requisitos funcionales (todos pertenecen al capstone REQ-USR-003 / REQ-USR-004)
| Legacy (REQ-01) | Significado | Equivalente en el esquema activo |
|---|---|---|
| RF-01 | Identificar al estudiante antes de asociar bicicleta | `REQ-USR-003` (identificación / Escenario 1) |
| RF-02 | Lectura del tag RFID | `REQ-USR-003` (lectura periódica) |
| RF-03 | Asociar tag con usuario, crear sesión | `REQ-USR-003` (inicio de sesión) |
| RF-04 | Generar identificador temporal de sesión | `REQ-USR-003` (identificador temporal) |
| RF-05 | Confirmar inicio del monitoreo | `REQ-USR-003` (Escenario 1) |
| RF-06 | Verificación periódica de presencia | `REQ-USR-003` + `RNF-PRD-002` |
| RF-07 | Contar fallos consecutivos | `REQ-USR-003` BR-02 |
| RF-08 | Alerta tras 3 fallos con lector sano | `REQ-USR-003` BR-02 (Escenario 3) |
| RF-09 | Notificar al usuario la alerta | `REQ-USR-003` (Escenario 3) |
| RF-10 | Reiniciar contador al detectar | `REQ-USR-003` (Escenario 2) |
| RF-11 | Solicitar finalización del monitoreo | `REQ-USR-004` |
| RF-12 | Detener verificaciones/alertas al cerrar | `REQ-USR-004` + `REQ-USR-003` BR-03 |
| RF-13 | Confirmar cierre al usuario | `REQ-USR-004` |
| RF-14 | Unicidad de sesión activa por tag | `REQ-USR-003` BR-01 |
| RF-15 | Aislar error del lector de ausencia | `REQ-USR-003` BR-04 / `RNF-PRD-003` |

### Requisitos no funcionales
| Legacy (REQ-01) | Significado | Equivalente en la matriz |
|---|---|---|
| RNF-01 | Intervalo configurable (30 s) | `RNF-PRD-002` |
| RNF-02 | Procesar lectura ≤ 2 s | `RNF-PRD-002` |
| RNF-03 | Alerta ≤ 10 s | `RNF-PRD-002` |
| RNF-04 | Identificador de sesión único/impredecible | `RNF-ORG-002` |
| RNF-05 | Proteger datos/credenciales | `RNF-ORG-001` / `RNF-ORG-002` |
| RNF-06 | Cifrado en tránsito | `RNF-ORG-002` |
| RNF-07 | Evitar alertas duplicadas | `RNF-PRD-003` |
| RNF-09 | Distinguir fallo lector vs ausencia | `RNF-PRD-003` |
| RNF-10 | Estados legibles | `RNF-PRD-005` |
| RNF-11 | Compatibilidad hardware | `RNF-ORG-003` |
| RNF-14 | Integridad usuario-tag-sesión | `RNF-PRD-003` / `RNF-ORG-001` |

*(RNF-08, RNF-12, RNF-13 del set legacy —disponibilidad, mantenibilidad, escalabilidad— no estaban referenciados en el diseño; la disponibilidad se cubre con `RNF-PRD-004`.)*

## Estado antes → después
> **Antes:** el Entregable 1 citaba `RF-01..RF-15`, `RNF-01..RNF-14`, `REQ-01`, `UH-2` (sin archivo) y `docs/decisions/ADR-0008-...` (ruta inexistente).
> **Después:** búsqueda de `RF-\d`, `RNF-\d\d`, `REQ-01`, `UH-2`, `ADR-000X-` en el archivo = 0; todas las referencias de requisito y ADR resuelven a artefactos reales.

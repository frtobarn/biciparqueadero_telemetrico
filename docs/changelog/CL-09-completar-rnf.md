# CL-09 — Completar los 8 requisitos no funcionales desde la matriz

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 9 — Completar los 8 RNF |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/RNF-PRD-001.md` — (modificado)
- `docs/requirements/RNF-PRD-002.md` — (modificado)
- `docs/requirements/RNF-PRD-003.md` — (modificado)
- `docs/requirements/RNF-PRD-004.md` — (modificado)
- `docs/requirements/RNF-PRD-005.md` — (modificado)
- `docs/requirements/RNF-ORG-001.md` — (modificado)
- `docs/requirements/RNF-ORG-002.md` — (modificado)
- `docs/requirements/RNF-ORG-003.md` — (modificado)

## Cambios
> Para cada uno de los 8 RNF:
> - Se eliminó el marcador `<badge> BORRADOR PARA VALIDACIÓN </badge>` y se añadió una **tabla de metadatos** (Status / Team / Date / Linked User Story) de la que carecían.
> - Se alineó el **título** al de la matriz (hoja 2): p. ej. RNF-PRD-001 → "Agilidad en validación de acceso físico", RNF-PRD-002 → "Oportunidad en alertas de seguridad y cupos", RNF-ORG-001 → "Protección de identidad y no rastreo individual", etc.
> - Se reemplazaron los **criterios de aceptación genéricos/placeholder** por criterios concretos y verificables con las **metas cuantificables** de la matriz:
>   - RNF-PRD-001: ≤ 1,5 s en 99 % de validaciones.
>   - RNF-PRD-002: intervalo configurable (inicial 30 s) + alerta ≤ 10 s tras 3 ausencias.
>   - RNF-PRD-003: 0 alertas de robo por fallo técnico + máx. 1 notificación por incidente.
>   - RNF-PRD-004: disponibilidad ≥ 99 % en horario operativo (excluye mantenimiento).
>   - RNF-PRD-005: 4 estados legibles + cambio de destino en ≤ 2 toques.
>   - RNF-ORG-001: conteo sin retención de imágenes + horario disociado (Ley 1581).
>   - RNF-ORG-002: permisos solo-lectura + extracción mínima + sesión con llave única.
>   - RNF-ORG-003: horario local offline + alta de parqueadero sin degradar respuesta.
> - En **RNF-PRD-001** se añadió una nota aclarando que su meta aplica a `REQ-USR-001` (diferido, `ADR-0009`): se conserva como meta de calidad pero no se ejercita en esta entrega.

## Razón
> Los 8 RNF estaban como stubs ("BORRADOR PARA VALIDACIÓN") sin tabla de metadatos y con criterios de aceptación genéricos de plantilla, pese a que la matriz (hoja 2) ya define sus metas cuantificables. El diseño los referencia tras la reescritura de IDs (CL-06/CL-07), por lo que debían quedar especificados.

## Referencia
> Matriz `Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «2. Req. No Funcionales (RNF)». `ADR-0009` (para RNF-PRD-001). Decisión aprobada Nº 6 (alcance b). Plantilla `Requirement_Template.md`.

## Estado antes → después
> **Antes:** 8 RNF con badge "BORRADOR", sin metadatos, con criterios de aceptación placeholder.
> **Después:** 8 RNF con título de matriz, tabla de metadatos, y criterios de aceptación concretos con las metas cuantificables de la matriz. Búsqueda de "BORRADOR PARA VALIDACIÓN" en `RNF-*.md` = 0.

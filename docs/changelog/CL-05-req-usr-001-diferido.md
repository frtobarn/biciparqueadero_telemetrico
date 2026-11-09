# CL-05 — Anotar REQ-USR-001 como diferido en requisito e historias

| | |
|---|---|
| **Fecha** | 2026-11-08 |
| **Tarea** | 5 — Anotar REQ-USR-001 diferido |
| **Autor(es)** | Team 6 |
| **Estado** | Completado |

## Archivos tocados
- `docs/requirements/REQ-USR-001.md` — (modificado)
- `docs/requirements/User_Histories.md` — (modificado: HU-002)

## Cambios
> - En `REQ-USR-001.md`: `Status` cambiado a "Diferido — fuera de alcance de la Entrega Final (ver `ADR-0009`)"; añadida nota de encabezado explicando el diferimiento y que el inicio/cierre de custodia se manejan vía `REQ-USR-003`/`REQ-USR-004`. El requisito **no se elimina**. Título alineado al de la matriz ("Validación de acceso ágil e inicio de custodia").
> - En `User_Histories.md` (HU-002): la línea de `REQ-USR-001` se anotó como diferida (ADR-0009), aclarando que la custodia se maneja con `REQ-USR-003`/`REQ-USR-004` en esta entrega.

## Razón
> La matriz mantiene `REQ-USR-001` como Must Have, pero el diseño lo declaraba "descartado". Para eliminar la contradicción sin perder el requisito, se registra el diferimiento formal (ADR-0009) y se anota de forma coherente en el requisito y en la historia de usuario.

## Referencia
> `ADR-0009-req-usr-001-fuera-de-alcance`. Matriz, fila REQ-USR-001. Decisión aprobada Nº 4.

## Estado antes → después
> **Antes:** REQ-USR-001 con Status "Draft", título legacy, sin referencia al diferimiento; HU-002 lo listaba como funcional activo.
> **Después:** REQ-USR-001 marcado "Diferido" con enlace a ADR-0009 y título de matriz; HU-002 refleja el diferimiento y la absorción de la custodia en REQ-USR-003/004.

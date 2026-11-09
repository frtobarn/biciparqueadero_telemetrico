# ADR-0009: REQ-USR-001 (validación de acceso en portería) fuera de alcance de la Entrega Final

Autores:
- Equipo G4IS (Team 6)

Fecha: 2026-11-08

## Estado

Aceptado

## Contexto

La Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`) lista `REQ-USR-001` — "Validación de acceso ágil e inicio de custodia" — como requisito funcional de Prioridad 1 (Must Have). Su criterio central exige validar el ingreso de una bicicleta en un **punto de control / portería** en un tiempo máximo de 1.5 segundos (ver `RNF-PRD-001`), lo que implica un punto físico de control de acceso con su propio hardware, separado del flujo de custodia por RFID.

El equipo cuenta con un plazo de aproximadamente un mes para la Entrega Final y **no dispone del hardware de portería** (torniquetes, punto de control físico de acceso) necesario para implementar y validar en terreno ese flujo. Los diagramas de diseño (Entregables 1 y 2) ya modelaron el **inicio y cierre de la custodia** como parte del flujo de monitoreo (`REQ-USR-003` y `REQ-USR-004`), que sí es construible con los nodos de borde RFID previstos.

## Decisión

`REQ-USR-001` queda **diferido / fuera de alcance de la Entrega Final**. No se implementará el control de acceso en portería ni su hardware asociado en esta iteración. El **inicio de la sesión de custodia** de la bicicleta queda **absorbido en `REQ-USR-003`** (registro e inicio de monitoreo) y su **cierre** en `REQ-USR-004` (finalización de estadía). `REQ-USR-001` **no se elimina** de la matriz ni del repositorio: sigue siendo una necesidad real del stakeholder, marcada como diferida para una iteración posterior.

## Alternativas consideradas

- **Implementar REQ-USR-001 completo en la Entrega Final:** descartada por el plazo de un mes y la ausencia de hardware de portería; introduciría el riesgo técnico más alto con el menor retorno para la entrega.
- **Eliminar REQ-USR-001 del alcance del proyecto:** descartada porque es una necesidad válida del stakeholder (agilizar el acceso en horas pico) registrada en la matriz; borrarlo perdería trazabilidad.
- **Reasignar la validación de acceso a un flujo puramente por software sin hardware de portería:** descartada porque el criterio de la matriz (paso por punto de control físico ≤ 1.5 s) no es verificable sin el punto de control real.

## Consecuencias

### Positivas

- El equipo concentra el esfuerzo del mes en los requisitos construibles y de mayor valor (`REQ-USR-002`, `REQ-USR-003`, `REQ-USR-004`, `REQ-USR-005`, `REQ-USR-008`).
- Se elimina la contradicción entre el diseño (que declaraba "se descarta REQ-USR-001") y la matriz (que lo mantiene como Must Have), reemplazándola por un diferimiento explícito y trazable.
- El inicio/cierre de custodia queda cubierto sin depender de hardware de portería.

### Negativas y costos aceptados

- La Entrega Final no cubrirá la agilización de acceso en portería (`REQ-USR-001`) ni su meta de ≤ 1.5 s (`RNF-PRD-001` queda parcialmente sin ejercitar en esta iteración).
- La ocupación de cupos (`REQ-USR-002`) dependerá del inicio/fin de sesiones de monitoreo y del conteo por visión local, no de un torniquete de acceso; esto debe tenerse en cuenta en los casos de bicicletas no registradas (ver preguntas abiertas de `REQ-USR-002` y la conciliación de `REQ-USR-005`).

## Requisitos e impacto relacionados

- **Difiere:** `REQ-USR-001`.
- **Absorbe su alcance de custodia en:** `REQ-USR-003` (inicio), `REQ-USR-004` (cierre).
- **Impacta supuestos de:** `REQ-USR-002` (origen de los eventos de ocupación), `REQ-USR-005` (conciliación de bicicletas no registradas).
- **Referencia de diseño:** `docs/design/01_Architectural_and_Detailed_Design.md` (nota de alcance de REQ-USR-001).

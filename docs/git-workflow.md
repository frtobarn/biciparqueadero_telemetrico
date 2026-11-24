# Flujo de Git, Pull Requests y Revisiones — Team 6

| | |
|---|---|
| **Equipo** | G6IS (Team 6) |
| **Repo** | `github.com/sebas2404/biciparqueadero_telemetrico` |
| **Incremento** | REQ-USR-002 (cupos disponibles) + migración a TypeScript (`ADR-0010`) |
| **Rama destino** | `main` |

Este documento es la regla operativa que el equipo debe seguir. El criterio de evaluación con mayor
peso es el **trabajo colaborativo** y la **trazabilidad en Git**, así que estas reglas no son
opcionales.

---

## 1. Ramas

- **Una rama de trabajo por tarea:** `feat/T-XXX-descripcion-corta`
  (ej. `feat/T-DB-01-parking-lots-collection`).
- Se abre desde `main` actualizado y se mergea de vuelta a `main` por PR.
- **Objetivo del miércoles:** dejar **una sola rama por repositorio** (`main`). Hay que revisar,
  fusionar y limpiar las ramas existentes antes del inicio de clase del miércoles. Si llegamos con
  múltiples ramas, el profesor hará el merge a su criterio (lo queremos evitar).
- Las ramas de trabajo se borran tras el merge.

## 2. Repositorio paralelo de implementaciones de prueba

Existe un repo paralelo con implementaciones **funcionales de prueba** al que todo el equipo tiene
acceso. Es el **origen a ajustar**, no la fuente de verdad:

- La fuente de verdad es `docs/` (diseño, contratos, ADR-0010).
- Cada owner toma la implementación de prueba de su área y la **ajusta a la documentación**
  (nombres, firmas, colecciones, rutas) antes de abrir el PR hacia `main`.
- Nunca se copia código de prueba que contradiga un contrato de `docs/contracts/`.

## 3. Commits

- **Cuenta individual de Git por persona** (trazabilidad de quién hizo qué y cuándo). No se commitea
  con la cuenta de otro.
- Mensajes claros y en el área correspondiente.
- **Stubs:** cuando se use un doble de prueba basado en un contrato, dejar dos commits separados y
  etiquetados:
  1. `stub: <Puerto/Contrato>` — se crea el stub según el contrato.
  2. `stub→real: <Puerto/Contrato>` — se elimina el stub y se integra la implementación real.
  Ambos pasos deben quedar visibles en el historial.

## 4. Pull Requests

### Descripción obligatoria de cada PR
1. **Qué está cambiando** (resumen del cambio).
2. **Evidencia de por qué se hace** (captura, log, resultado de prueba, o referencia al contrato/tarjeta).
3. **Dueño de la solución** (owner).
4. **Contrato seguido** (enlace al archivo de `docs/contracts/`).

### Plantilla de PR (pegar en la descripción)

```md
## Qué cambia
<resumen>

## Por qué / evidencia
<captura, log o resultado; p. ej. GET /api/v1/parking-lots devuelve availableSpots correcto>

## Dueño de la solución
@usuario

## Contrato seguido
docs/contracts/NN-xxxx.md

## Verificación (DoD)
- [ ] Revisado por alguien
- [ ] Mergeado
- [ ] Ejecutable (levanta en GCP sin errores)
- [ ] Comportamiento observable claro
```

## 5. Revisiones (code review)

- **Sin aprobaciones automáticas.** No se aprueba un PR sin revisión real; debe haber iteración y
  conversación técnica.
- El revisor deja **al menos un comentario clasificado** antes de aprobar, con la etiqueta en el
  título del comentario:
  - **[Bloqueante]** — impide aprobar hasta corregir (error real, rompe contrato, no compila).
  - **[Nit]** — algo mal hecho o poco claro, no grave (ej. variable `q` en vez de un nombre
    descriptivo). No bloquea.
  - **[Opcional]** — sugerencia de mejora alternativa.
- **Tono:** directo y técnico, sin rodeos. **Cero tolerancia** a faltas de respeto o discriminación
  en los comentarios.

## 6. Definition of Done (DoD) — "verificado"

Un cambio se considera **verificado/funcionando** solo si cumple los 4 criterios:
1. **Revisado** por alguien (con comentario clasificado).
2. **Mergeado** a `main`.
3. **Ejecutable:** compila y levanta sin errores (en GCP, `docker compose up -d` con el stack `team-6`).
4. **Comportamiento observable** claro (se puede demostrar en vivo: cupos cambian en la PWA).

## 7. Preparación para la sustentación

El profesor tomará **un PR al azar** y llamará al **autor y al revisor** (máx. 2 oportunidades de
respuesta). Ambos deben poder explicar, sobre ese PR:
1. Qué **código de respuesta** HTTP entrega el servidor al cliente.
2. Qué **contrato** siguieron (archivo de `docs/contracts/`).
3. En qué **colección** de MongoDB se escribe.
4. Los **4 puntos de verificación** del DoD.

Si el autor o el revisor no saben explicar el código, baja la nota del grupo. Por eso: **no
apruebes un PR que no entiendes**, y **no abras un PR que no puedes defender**.

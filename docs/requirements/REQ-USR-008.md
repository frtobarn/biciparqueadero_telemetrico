# REQ-USR-008 — Administración de biciparqueaderos y capacidades

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-005 |

---

## 1. Overview

**Requirement Statement**
> El sistema debe permitir al personal administrativo registrar nuevos biciparqueaderos, modificar la capacidad máxima de los existentes y deshabilitarlos o eliminarlos temporalmente, manteniendo el catálogo del campus acorde con la operación real, respetando las bicicletas que ya están dentro y excluyendo de inmediato de las recomendaciones a los biciparqueaderos deshabilitados.

**Type:** Functional
*(Filtro de Tecnología Perfecta: incluso con un computador perfecto, el personal administrativo seguiría necesitando mantener el catálogo de biciparqueaderos y capacidades acorde con la infraestructura real. Por tanto el comportamiento es funcional.)*

**Source / Evidence**
> Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-008, Prioridad 2 - Alta / Should Have): *"Como administrador del sistema, quiero registrar nuevos biciparqueaderos, modificar la capacidad máxima de los existentes o deshabilitarlos temporalmente para mantener el catálogo del campus acorde con la operación real"*. Historia de Usuario `HU-005`.

**Need**
> Mantener la configuración del sistema (biciparqueaderos y capacidades) alineada con la infraestructura disponible, sin depender de soporte técnico.

**Value / Rationale**
> La infraestructura universitaria cambia por obras, cierres temporales o nuevos módulos; los administrativos deben poder actualizar estos datos de forma autónoma.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> - **BR-01 (Alta de biciparqueadero):** El administrador puede dar de alta un biciparqueadero indicando nombre, ubicación en el campus y número total de cupos.
> - **BR-02 (Ajuste de capacidad respetando ocupación):** Al aumentar o reducir la capacidad máxima, el cálculo de cupos disponibles se ajusta de inmediato respetando las bicicletas que ya están dentro (`REQ-USR-002`).
> - **BR-03 (Deshabilitación/eliminación excluye de recomendaciones):** Al deshabilitar o eliminar un biciparqueadero por cierre o mantenimiento, este deja de ofrecerse de inmediato en las recomendaciones de ruta (`REQ-USR-006`/`007`).

**Constraint(s)**
> - La reducción de capacidad no debe eliminar ni invalidar las estancias activas ya existentes; debe aplicarse una regla explícita de transición.
> - El alta de un biciparqueadero no debe degradar el tiempo de respuesta de las funciones operativas (`RNF-ORG-003`).

**Assumption(s)**
> - Se asume un rol administrativo autenticado con permisos de gestión.
> - Se asume que cada biciparqueadero mantiene su relación 1:1 con un nodo de borde cuando aplica (ver diseño).

**Dependenc(ies)**
> - `REQ-USR-002` (el cálculo de cupos que se ajusta con la capacidad).
> - `REQ-USR-006` / `REQ-USR-007` (recomendaciones que deben excluir biciparqueaderos deshabilitados).
> - `RNF-ORG-003` (el alta no debe degradar la respuesta operativa).

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| Reducir la capacidad por debajo de la ocupación actual o deshabilitar un parqueadero con bicicletas dentro. | Medium | High | Regla explícita de transición: preservar estancias activas y bloquear nuevos ingresos; no forzar cupos negativos (`REQ-USR-002` BR-01). |
| Un biciparqueadero deshabilitado sigue apareciendo en recomendaciones. | Low | Medium | Excluirlo de inmediato de `REQ-USR-006`/`007` al cambiar su estado. |
| El alta masiva degrada el tiempo de respuesta. | Low | Medium | Validar que la operación administrativa no bloquee las funciones operativas (`RNF-ORG-003`). |

**Open Questions**
> 1. ¿Qué regla exacta se aplica al reducir capacidad por debajo de la ocupación actual (bloquear ingresos hasta drenar, o rechazar el cambio)?
> 2. ¿La eliminación es lógica (deshabilitación permanente) o física? ¿Qué pasa con el histórico?

---

## 3. Priority & Estimation

**Priority model used:** MoSCoW *(conforme a la matriz)*

**Priority assigned:**
> Because mantener el catálogo de biciparqueaderos y capacidades acorde con la infraestructura real es necesario para que los cupos y las recomendaciones sean correctos, pero no es parte del ciclo crítico de custodia/alerta (matriz, fila REQ-USR-008, Prioridad 2 - Alta), we assigned **Should Have (Prioridad 2 — Alta)**, accepting the trade-off of que, de no estar en una primera iteración, la configuración podría gestionarse provisionalmente de forma manual. We considered **Must Have** and didn't use it because el ciclo central del sistema (consulta de cupos, monitoreo y alerta) puede operar con un catálogo precargado.

**Estimate (confidence):** Medium
> Las operaciones CRUD de biciparqueaderos y el ajuste de capacidad son bien entendidos; la incertidumbre está en la regla de transición al reducir capacidad con bicicletas dentro.

---

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> Como **administrador del sistema**,
> quiero **registrar, modificar la capacidad y deshabilitar/eliminar biciparqueaderos**,
> para **mantener el catálogo del campus acorde con la operación real sin depender de soporte técnico**.

### 4.2 Acceptance Criteria

**Scenario 1 — Alta de un biciparqueadero (Flujo Principal)**
> **Given** un administrador autenticado
> **When** da de alta un biciparqueadero con nombre, ubicación y número total de cupos
> **Then** el biciparqueadero queda registrado y disponible para consulta/recomendación.

**Scenario 2 — Ajuste de capacidad respetando ocupación (Flujo Principal)**
> **Given** un biciparqueadero con bicicletas dentro
> **When** el administrador aumenta o reduce su capacidad máxima
> **Then** el cálculo de cupos disponibles se ajusta de inmediato respetando las bicicletas ya presentes (sin cupos negativos).

**Scenario 3 — Deshabilitación excluye de recomendaciones (Alternativo)**
> **Given** un biciparqueadero en operación
> **When** el administrador lo deshabilita o elimina por cierre/mantenimiento
> **Then** deja de ofrecerse de inmediato en las recomendaciones de ruta (`REQ-USR-006`/`007`).

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Administrar biciparqueaderos y capacidades |
| **Actor** | Administrador del sistema; servicio de disponibilidad; servicio de recomendaciones |
| **Goal** | Mantener el catálogo y las capacidades alineados con la infraestructura real. |
| **Trigger** | El administrador crea, modifica o deshabilita un biciparqueadero. |
| **Precondition** | El administrador está autenticado con permisos de gestión. |

**Main Flow**
1. El administrador selecciona la operación (alta, modificar capacidad, deshabilitar/eliminar).
2. El sistema valida los datos y los permisos.
3. El sistema aplica el cambio en el catálogo.
4. El sistema recalcula los cupos disponibles respetando las bicicletas presentes (`REQ-USR-002`).
5. El sistema propaga el cambio a consultas y recomendaciones.

**Alternative Flow**
> - **A1 — Deshabilitar/eliminar:** el biciparqueadero se excluye de inmediato de recomendaciones y consultas de disponibilidad, preservando las estancias activas que aún tenga.

**Exception**
> - **E1 — Reducción por debajo de la ocupación:** si se intenta reducir la capacidad por debajo de la ocupación actual, el sistema aplica la regla de transición definida (preservar estancias y bloquear nuevos ingresos) sin forzar cupos negativos, o rechaza el cambio informando la causa.

**Postcondition**
> El catálogo y las capacidades reflejan la operación real; los cupos y las recomendaciones quedan consistentes con el cambio.

**Flow Diagram**

```mermaid
flowchart TD
    A([Trigger: administrador crea / modifica / deshabilita un biciparqueadero]) --> B["1. Seleccionar operación"]
    B --> C["2. Validar datos y permisos"]
    C --> D{"¿Operación?"}
    D -- "Alta / modificar capacidad" --> E["3. Aplicar cambio en el catálogo"]
    D -- "Deshabilitar / eliminar" --> F["ALTERNATIVA A1: excluir de recomendaciones; preservar estancias activas"]
    E --> G{"¿Reduce capacidad por debajo de la ocupación?"}
    G -- "Sí" --> X["EXCEPCIÓN E1: aplicar regla de transición (sin cupos negativos) o rechazar"]
    G -- "No" --> H["4. Recalcular cupos respetando bicicletas presentes (REQ-USR-002)"]
    X --> H
    F --> I["5. Propagar cambio a consultas y recomendaciones"]
    H --> I
    I --> Z(["Postcondición: catálogo, cupos y recomendaciones consistentes"])

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,C,E,H,I mainflow;
    class F alt;
    class X exception;
```

---

## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia (matriz, fila REQ-USR-008; `HU-005`): la infraestructura universitaria cambia y los administrativos deben actualizar el catálogo sin soporte técnico → Necesidad: "mantener la configuración alineada con la infraestructura" → `REQ-USR-008`.

**Forward — what will this affect?**
> `REQ-USR-008` → **Diseño:** operaciones de `PARKING` (`ParkingAvailabilityService.reconcileCapacity()`, entidad `BicycleParkingLot`) y vistas del `Panel Administrativo (ADMIN_UI)` (ver `docs/design/01_Architectural_and_Detailed_Design.md`) → **Implementación:** CRUD de biciparqueaderos, ajuste de capacidad con regla de transición, exclusión de deshabilitados en recomendaciones → **Pruebas:** alta, ajuste de capacidad con ocupación, deshabilitación y exclusión de recomendaciones.

**Impact Analysis — if this requirement changes, what else might need to change?**
- [x] Business Rules
- [x] Constraints
- [x] Dependencies
- [ ] Risks
- [x] Acceptance Criteria
- [ ] Estimate
- [ ] Priority
- [x] Future Design
- [x] Future Tests

> Un cambio en la regla de transición de capacidad afectaría las reglas de negocio, las dependencias con `REQ-USR-002`/`REQ-USR-006`/`007`, los criterios de aceptación, el diseño y las pruebas.

---

## 6. Validation — Quality Gate

- [x] **Valid?** Respaldado por la matriz (fila REQ-USR-008) y `HU-005`.
- [ ] **Clear / Unambiguous?** La regla de reducción de capacidad por debajo de la ocupación requiere precisarse.
- [x] **Atomic?** Describe la gestión del catálogo de biciparqueaderos y sus capacidades.
- [x] **Necessary?** Sin él, el catálogo y las capacidades quedarían desactualizados respecto a la infraestructura real.
- [x] **Feasible?** Operaciones CRUD y recálculo bien entendidos.
- [x] **Verifiable?** Verificable con los escenarios de alta, ajuste de capacidad y deshabilitación.
- [x] **Consistent?** Coherente con `REQ-USR-002`, `REQ-USR-006`/`007` y `RNF-ORG-003`.
- [ ] **Complete enough?** Falta definir la regla exacta de transición de capacidad y el tipo de eliminación (lógica/física).
- [x] **Traceable?** Trazable a la matriz, `HU-005` y los artefactos de diseño.

> **Nota:** se dejan sin marcar **Clear/Unambiguous** y **Complete enough** hasta definir la regla de transición de capacidad y la semántica de eliminación.

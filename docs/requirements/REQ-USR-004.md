# REQ-USR-004 — Finalización de estadía y salida autorizada

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-002 |

---

## 1. Overview

**Requirement Statement**
> El sistema debe permitir al estudiante biciusuario notificar su salida al retirar la bicicleta del biciparqueadero para cerrar su sesión de custodia, desactivar de inmediato las alertas de ausencia asociadas, confirmar el cierre al usuario y liberar el cupo correspondiente en la disponibilidad pública.

**Type:** Functional
*(Filtro de Tecnología Perfecta: incluso con un computador perfecto, el estudiante seguiría necesitando declarar su salida para cerrar la custodia y evitar falsas alarmas. Por tanto el comportamiento es funcional.)*

**Source / Evidence**
> Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-004, Prioridad 1 - Crítica / Must Have): *"Como estudiante biciusuario, quiero notificar mi salida al retirar mi bicicleta del biciparqueadero para cerrar mi sesión de cuidado, liberar el cupo y evitar que se disparen alertas por retiro no autorizado"*. Historia de Usuario `HU-002`.

**Need**
> Cerrar correctamente la custodia al retirar la bicicleta, distinguiendo un retiro legítimo del dueño de una extracción irregular.

**Value / Rationale**
> Evita alertas posteriores a una salida legítima y libera la capacidad de inmediato para otros ciclistas.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> - **BR-01 (Estancia activa requerida):** Solo puede finalizarse una sesión de custodia que esté activa para la bicicleta del estudiante.
> - **BR-02 (Silenciamiento tras cierre):** Al confirmarse la salida, no deben emitirse nuevas alertas de ausencia para esa sesión (coherente con `REQ-USR-003` BR-03).
> - **BR-03 (Liberación de cupo):** El cupo liberado se suma de inmediato a la disponibilidad pública del biciparqueadero (`REQ-USR-002`).

**Constraint(s)**
> - El cierre debe ser consistente con el registro de ocupación; no debe liberar un cupo si no había una estancia activa.
> - No se implementa un punto de salida en portería (`REQ-USR-001` diferido, `ADR-0009`): la finalización se solicita desde la aplicación del estudiante.

**Assumption(s)**
> - Se asume que el estudiante solicitará finalizar el monitoreo antes o en el momento de retirar físicamente la bicicleta.
> - Se asume que la sesión de custodia fue creada por `REQ-USR-003`.

**Dependenc(ies)**
> - `REQ-USR-003` (la sesión de custodia que se cierra; comparte la máquina de estados de monitoreo).
> - `REQ-USR-002` (liberación/actualización del cupo).
> - `RNF-PRD-003` (no generar falsas alarmas durante/after del cierre).

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| El estudiante retira la bicicleta sin solicitar el cierre, disparando una alerta de ausencia. | Medium | Medium | Mensaje claro de recordatorio; conciliación posterior por el operador (`REQ-USR-005`). |
| Discrepancia entre la solicitud digital de salida y la detección física. | Medium | Medium | Registrar la discrepancia para conciliación (`REQ-USR-005`), sin declarar un cierre no confirmado. |
| Solicitud de cierre sin sesión activa. | Low | Low | Informar que no existe sesión activa, sin alterar otras sesiones. |

**Open Questions**
> 1. ¿Qué evidencia autoriza el cierre (solo la solicitud del estudiante autenticado, o también una confirmación física)?
> 2. ¿Qué ocurre si la solicitud digital de salida y la detección física discrepan?

---

## 3. Priority & Estimation

**Priority model used:** MoSCoW *(conforme a la matriz)*

**Priority assigned:**
> Because cerrar la custodia de forma limpia es indispensable para no generar falsas alarmas y para liberar cupos en tiempo real (matriz, fila REQ-USR-004, Prioridad 1 - Crítica), we assigned **Must Have (Prioridad 1 — Crítica)**, accepting the trade-off of depender de que el estudiante recuerde declarar su salida. We considered **Should Have** and didn't use it because sin un cierre explícito el sistema no puede distinguir una salida legítima de un posible retiro no autorizado.

**Estimate (confidence):** Medium
> El flujo de cierre es claro y reutiliza la máquina de estados de `REQ-USR-003`; la incertidumbre está en la conciliación ante discrepancias físicas.

---

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> Como **estudiante biciusuario**,
> quiero **notificar mi salida al retirar mi bicicleta para cerrar mi sesión de custodia**,
> para **liberar el cupo y evitar que se disparen alertas por un retiro que yo mismo hice**.

### 4.2 Acceptance Criteria

**Scenario 1 — Cierre de custodia exitoso (Flujo Principal)**
> **Given** un estudiante con una sesión de custodia activa
> **When** indica desde su aplicación que va a retirar su bicicleta y el sistema confirma la solicitud
> **Then** el sistema cierra la sesión (estado `Monitoreo finalizado`), desactiva de inmediato las alertas de ausencia y envía una confirmación de cierre exitoso.

**Scenario 2 — Liberación inmediata del cupo (Flujo Principal)**
> **Given** una sesión que se cierra correctamente
> **When** se confirma la salida
> **Then** el cupo liberado se suma de inmediato a la disponibilidad pública del biciparqueadero (`REQ-USR-002`).

**Scenario 3 — Solicitud de cierre sin sesión activa (Excepción)**
> **Given** un estudiante sin sesión de custodia activa
> **When** solicita finalizar el monitoreo
> **Then** el sistema informa que no existe una sesión activa para finalizar y no altera otras sesiones.

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Finalizar estadía y salida autorizada |
| **Actor** | Estudiante biciusuario; servicio de monitoreo; servicio de disponibilidad |
| **Goal** | Cerrar la custodia, desactivar alertas y liberar el cupo. |
| **Trigger** | El estudiante solicita finalizar su monitoreo antes de retirar la bicicleta. |
| **Precondition** | Existe una sesión de custodia activa asociada al estudiante. |

**Main Flow**
1. El estudiante solicita finalizar el monitoreo desde su aplicación.
2. El sistema valida que exista una sesión activa para ese estudiante/bicicleta.
3. El sistema cierra la sesión y cambia su estado a `Monitoreo finalizado`.
4. El sistema desactiva las alertas de ausencia para esa sesión.
5. El sistema libera el cupo y actualiza la disponibilidad pública (`REQ-USR-002`).
6. El sistema confirma el cierre exitoso al estudiante.

**Alternative Flow**
> - **A1 — Cierre con incidente de ausencia abierto:** si existe una alerta pendiente o en cola, al confirmar el cierre el sistema la cancela/invalida y no emite nuevas alertas para esa sesión.

**Exception**
> - **E1 — Sin sesión activa:** si el estudiante no tiene una sesión vigente, el sistema informa que no hay sesión que finalizar y no altera otras sesiones.
> - **E2 — Discrepancia física:** si la detección física contradice la solicitud, el sistema registra la discrepancia para conciliación (`REQ-USR-005`) sin declarar un cierre no confirmado.

**Postcondition**
> La sesión queda en `Monitoreo finalizado`, sin nuevas alertas, y el cupo liberado se refleja en la disponibilidad pública.

**Flow Diagram**

```mermaid
flowchart TD
    A([Trigger: estudiante solicita finalizar el monitoreo]) --> B["1. Validar sesión activa del estudiante"]
    B --> C{"¿Existe sesión activa?"}
    C -- "No" --> X["EXCEPCIÓN E1: informar que no hay sesión activa"]
    X --> Z(["Fin: sin cambios en otras sesiones"])
    C -- "Sí" --> D["2. Cerrar sesión (estado 'Monitoreo finalizado')"]
    D --> E["3. Desactivar alertas de ausencia"]
    E --> F{"¿Había alerta/incidente pendiente?"}
    F -- "Sí" --> G["ALTERNATIVA A1: cancelar/invalidar alerta pendiente"]
    F -- "No" --> H["4. Liberar cupo y actualizar disponibilidad (REQ-USR-002)"]
    G --> H
    H --> I["5. Confirmar cierre exitoso al estudiante"]
    I --> Z2(["Postcondición: custodia cerrada y cupo liberado"])

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,D,E,H,I mainflow;
    class G alt;
    class X exception;
```

---

## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia (matriz, fila REQ-USR-004; `HU-002`): el estudiante necesita cerrar su custodia al retirarse para liberar el cupo y evitar falsas alarmas → Necesidad: "cerrar correctamente la custodia al retirar la bicicleta" → `REQ-USR-004`.

**Forward — what will this affect?**
> `REQ-USR-004` → **Diseño:** operación `stop()` de `MonitoringUseCaseService` y transición a `MONITORING_FINISHED` (ver `docs/design/01_Architectural_and_Detailed_Design.md` y el Diagrama de Secuencia 1.1 Fase 3 del Entregable 2) + liberación de cupo en `PARKING` → **Implementación:** endpoint de cierre, cancelación de alertas en cola, actualización de disponibilidad → **Pruebas:** cierre con/ sin sesión activa, no emisión de alertas tras cierre, liberación de cupo.

**Impact Analysis — if this requirement changes, what else might need to change?**
- [x] Business Rules
- [ ] Constraints
- [x] Dependencies
- [ ] Risks
- [x] Acceptance Criteria
- [ ] Estimate
- [ ] Priority
- [x] Future Design
- [x] Future Tests

> Un cambio en el mecanismo de autorización del cierre afectaría las reglas de negocio, las dependencias con `REQ-USR-003`/`REQ-USR-002`, los criterios de aceptación, el diseño y las pruebas.

---

## 6. Validation — Quality Gate

- [x] **Valid?** Respaldado por la matriz (fila REQ-USR-004) y `HU-002`.
- [x] **Clear / Unambiguous?** El cierre, el silenciamiento de alertas y la liberación de cupo son observables.
- [x] **Atomic?** Describe un único ciclo: finalización de la custodia.
- [x] **Necessary?** Sin él no se distingue una salida legítima de un retiro no autorizado.
- [x] **Feasible?** Reutiliza la máquina de estados de `REQ-USR-003`.
- [x] **Verifiable?** Verificable por el estado `Monitoreo finalizado`, la ausencia de alertas y el aumento del cupo.
- [x] **Consistent?** Coherente con `REQ-USR-003` (BR-03), `REQ-USR-002` y `RNF-PRD-003`.
- [ ] **Complete enough?** Quedan abiertas las preguntas sobre autorización del cierre y manejo de discrepancia física.
- [x] **Traceable?** Trazable a la matriz, `HU-002` y los artefactos de diseño.

> **Nota:** se deja sin marcar **Complete enough** hasta resolver las 2 preguntas abiertas (autorización del cierre y discrepancia física).

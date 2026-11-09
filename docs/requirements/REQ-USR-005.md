# REQ-USR-005 — Detección y conciliación de anomalías en accesos

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-004 |

---

## 1. Overview

**Requirement Statement**
> El sistema debe detectar secuencias irregulares en los puntos de acceso (salidas sin ingreso previo, fallos de lectura o interrupciones de equipo), notificarlas claramente al operador del biciparqueadero y ofrecer una opción de conciliación para corregir el cupo físico real, sin disparar falsas alarmas de robo a los estudiantes.

**Type:** Functional
*(Filtro de Tecnología Perfecta: incluso con un computador perfecto, el operador seguiría necesitando identificar y corregir discrepancias entre la ocupación física y la registrada. Por tanto el comportamiento es funcional.)*

**Source / Evidence**
> Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-005, Prioridad 1 - Crítica / Must Have): *"Como encargado de biciparqueadero, quiero recibir avisos claros cuando ocurran secuencias irregulares en los puntos de acceso (como salidas sin entrada previa o fallas de lectura) para corregir el cupo real y atender posibles novedades de seguridad"*. Historia de Usuario `HU-004`.

**Need**
> Mantener la ocupación registrada alineada con la situación física real del biciparqueadero y detectar novedades de seguridad.

**Value / Rationale**
> Evita que una anomalía no resuelta distorsione el conteo de cupos (`REQ-USR-002`) y afecte las recomendaciones (`REQ-USR-006`/`007`), y permite atender incidentes operativos.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> - **BR-01 (Salida sin ingreso previo):** Un intento de salida de una bicicleta sin un ingreso activo previo se marca como anomalía operativa y se notifica al encargado.
> - **BR-02 (Error de lectura sin falsa alarma):** Un fallo técnico o interrupción de energía/red de un punto de lectura se informa como *"Error de lectura en punto"* al operador, sin disparar alertas de robo a los estudiantes (coherente con `REQ-USR-003` BR-04 y `RNF-PRD-003`).
> - **BR-03 (Conciliación del cupo):** El operador dispone de una opción rápida para ajustar y sincronizar el cupo físico real tras verificar la anomalía en sitio (`REQ-USR-002`).

**Constraint(s)**
> - La conciliación no debe presentar un conteo no verificado como disponibilidad confirmada.
> - No se implementa un punto de control de acceso en portería (`REQ-USR-001` diferido, `ADR-0009`); las anomalías provienen de las lecturas de los nodos de borde y de reportes del operador.

**Assumption(s)**
> - Se asume que existe un rol operador/seguridad con permisos para conciliar.
> - Se asume que el punto de lectura puede reportar su salud operativa.

**Dependenc(ies)**
> - `REQ-USR-002` (el conteo de cupos que se concilia).
> - `REQ-USR-003` (origen de los eventos de presencia/fallo de lector).
> - `RNF-PRD-003` (distinguir fallo técnico de ausencia; no generar falsas alarmas).

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| Una anomalía no detectada se propaga al conteo de cupos y a las recomendaciones. | Medium | High | Detección automática de secuencias irregulares + trazabilidad de la conciliación. |
| El operador concilia sin verificar en sitio, introduciendo un dato erróneo. | Medium | Medium | Registrar autoría y justificación de cada conciliación; permitir reversión. |
| Un fallo de lector se interpreta como robo y alarma al estudiante. | Medium | High | Clasificar «Error de lectura en punto» sin disparar alertas de ausencia (`RNF-PRD-003`). |

**Open Questions**
> 1. ¿Qué condiciones concretas constituyen una "anomalía" y qué umbrales las disparan?
> 2. ¿Qué nivel de trazabilidad/autoría se exige para cada conciliación?

---

## 3. Priority & Estimation

**Priority model used:** MoSCoW *(conforme a la matriz)*

**Priority assigned:**
> Because una anomalía no resuelta corrompe la exactitud de los cupos y puede ocultar incidentes de seguridad (matriz, fila REQ-USR-005, Prioridad 1 - Crítica), we assigned **Must Have (Prioridad 1 — Crítica)**, accepting the trade-off of requerir intervención manual del operador para la conciliación. We considered **Should Have** and didn't use it because sin conciliación el conteo de cupos pierde confiabilidad de forma acumulativa.

**Estimate (confidence):** Low
> El flujo de detección y conciliación es claro, pero la definición precisa de qué secuencias constituyen anomalía y los umbrales requieren validación con los operadores.

---

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> Como **operador de biciparqueadero / personal de seguridad**,
> quiero **recibir avisos claros de secuencias irregulares y poder conciliar el cupo real**,
> para **mantener la ocupación registrada alineada con la realidad física y atender novedades de seguridad**.

### 4.2 Acceptance Criteria

**Scenario 1 — Salida sin ingreso previo (Flujo Principal)**
> **Given** un punto de acceso operativo
> **When** se registra el intento de salida de una bicicleta que no tenía un ingreso activo previo
> **Then** el sistema marca el evento como anomalía operativa y notifica al encargado del punto.

**Scenario 2 — Error de lectura sin falsa alarma (Alternativo/Excepción)**
> **Given** un punto de lectura con falla técnica o interrupción de energía/red
> **When** el sistema detecta la condición
> **Then** informa *"Error de lectura en punto"* al operador y **no** dispara alertas de robo a los estudiantes.

**Scenario 3 — Conciliación del cupo (Flujo Principal)**
> **Given** una anomalía verificada en sitio por el operador
> **When** el operador usa la opción de conciliación
> **Then** el sistema ajusta y sincroniza el cupo físico real del biciparqueadero, dejando traza de la conciliación.

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Detectar y conciliar anomalías en accesos |
| **Actor** | Operador de biciparqueadero / seguridad; servicio de disponibilidad; punto de detección |
| **Goal** | Identificar secuencias irregulares y restablecer un cupo físico confiable. |
| **Trigger** | El sistema detecta una secuencia irregular, o el operador reporta una anomalía. |
| **Precondition** | Existe un rol operador autorizado y biciparqueaderos con cupo registrado. |

**Main Flow**
1. El sistema detecta una secuencia irregular (p. ej. salida sin ingreso previo) o recibe un reporte del operador.
2. El sistema clasifica y notifica la anomalía al encargado del punto.
3. El operador verifica la situación física en sitio.
4. El operador ejecuta la opción de conciliación para ajustar el cupo real.
5. El sistema actualiza la disponibilidad (`REQ-USR-002`) y registra la traza de la conciliación.

**Alternative Flow**
> - **A1 — Fallo de lector:** si la anomalía es un fallo técnico del punto de lectura, el sistema informa *"Error de lectura en punto"* al operador sin alarmar a los estudiantes.

**Exception**
> - **E1 — Anomalía no resoluble automáticamente:** si el sistema no puede resolverla, la deja identificada y pendiente de conciliación, sin presentar un conteo no verificado como confirmado.

**Postcondition**
> La anomalía queda notificada y, tras la conciliación, el cupo registrado vuelve a corresponder con la ocupación física; toda conciliación queda trazada.

**Flow Diagram**

```mermaid
flowchart TD
    A([Trigger: secuencia irregular detectada o reporte del operador]) --> B["1. Clasificar la anomalía"]
    B --> C{"¿Tipo de anomalía?"}
    C -- "Salida sin ingreso previo" --> D["2. Notificar anomalía operativa al encargado"]
    C -- "Fallo del punto de lectura" --> E["ALTERNATIVA A1: informar 'Error de lectura en punto' sin alarmar al estudiante"]
    D --> F["3. Operador verifica en sitio"]
    E --> F
    F --> G{"¿Conciliable?"}
    G -- "Sí" --> H["4. Conciliar y ajustar cupo real (REQ-USR-002)"]
    G -- "No" --> X["EXCEPCIÓN E1: dejar anomalía identificada y pendiente"]
    H --> I["5. Actualizar disponibilidad y registrar traza"]
    I --> Z(["Postcondición: cupo confiable, conciliación trazada"])
    X --> Z

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,D,F,H,I mainflow;
    class E alt;
    class X exception;
```

---

## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia (matriz, fila REQ-USR-005; `HU-004`): en entornos de alto flujo ocurren situaciones atípicas que distorsionan la ocupación o encubren incidentes → Necesidad: "mantener la ocupación registrada alineada con la situación física" → `REQ-USR-005`.

**Forward — what will this affect?**
> `REQ-USR-005` → **Diseño:** operación de conciliación en `PARKING` (`ParkingAvailabilityService.reconcileCapacity()`), vistas del `Panel Administrativo (ADMIN_UI)` y clasificación de fallos en `TELEMETRY`/`MONITOR` (ver `docs/design/01_Architectural_and_Detailed_Design.md`) → **Implementación:** detección de secuencias irregulares, notificación al operador, acción de conciliación con traza → **Pruebas:** salida sin ingreso, error de lectura sin falsa alarma, conciliación de cupo.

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

> Un cambio en la definición de "anomalía" o en el mecanismo de conciliación afectaría las reglas de negocio, las dependencias con `REQ-USR-002`/`REQ-USR-003`, los criterios de aceptación, el diseño y las pruebas.

---

## 6. Validation — Quality Gate

- [x] **Valid?** Respaldado por la matriz (fila REQ-USR-005) y `HU-004`.
- [ ] **Clear / Unambiguous?** La detección de "secuencias irregulares" requiere precisar qué condiciones/umbrales la disparan.
- [x] **Atomic?** Describe un ciclo coherente: detección → notificación → conciliación.
- [x] **Necessary?** Sin conciliación el conteo de cupos pierde confiabilidad acumulativa.
- [ ] **Feasible?** Depende de poder detectar las secuencias irregulares con la telemetría disponible.
- [x] **Verifiable?** Verificable con los escenarios de salida sin ingreso, error de lectura y conciliación.
- [x] **Consistent?** Coherente con `REQ-USR-002`, `REQ-USR-003` y `RNF-PRD-003`.
- [ ] **Complete enough?** Faltan definir las condiciones de anomalía y la trazabilidad exigida.
- [x] **Traceable?** Trazable a la matriz, `HU-004` y los artefactos de diseño.

> **Nota:** se dejan sin marcar **Clear/Unambiguous**, **Feasible** y **Complete enough** hasta precisar las condiciones de anomalía y validar la detección con los operadores.

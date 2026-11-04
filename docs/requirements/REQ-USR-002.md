# REQ-USR-002 — Sincronizar la disponibilidad de espacios

| | |
|---|---|
| **Status** | Draft |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 12/11/2026 |
| **Linked User Story / AC** | HU-003 |

## 1. Overview

**Requirement Statement**

> El sistema debe actualizar la cantidad de espacios disponibles en los parqueaderos cada vez que se registre una entrada o salida de bicicleta, y presentar información consistente entre el mapa y la lista de parqueaderos, de manera que los usuarios puedan consultar el estado de ocupación y tomar decisiones con información fiable.

**Type:** Functional
> Expresa una capacidad observable del sistema: actualizar la disponibilidad a partir de los eventos de entrada y salida y reflejarla consistentemente en las interfaces de consulta, sin imponer una tecnología concreta.

**Source / Evidence**

> La matriz de requerimientos de usuario exige mantener un conteo exacto de los espacios disponibles en tiempo real y garantizar la consistencia de la información presentada en el mapa y en la lista de parqueaderos.

**Need**

> Consultar información fiable y actualizada sobre la disponibilidad de espacios para decidir dónde estacionar una bicicleta.

**Value / Rationale**

> Evita decisiones basadas en información desactualizada o contradictoria, reduce la incertidumbre al seleccionar un parqueadero y permite que estudiantes y operadores consulten una representación coherente de la ocupación.

---

## 2. Context

### Business Rule(s)

> **BR-01 — Actualización por eventos de acceso:** cada entrada o salida de bicicleta registrada debe reflejarse en el estado de ocupación del parqueadero correspondiente.
>
> **BR-02 — Consistencia entre representaciones:** el mapa y la lista de parqueaderos deben presentar información coherente sobre la disponibilidad de un mismo parqueadero.
>
> **BR-03 — Correspondencia con el estado registrado:** la cantidad de espacios disponibles debe corresponder al estado de ocupación reconocido por el sistema; no debe actualizarse como si una operación hubiera ocurrido cuando el evento no ha sido confirmado.
>
> **BR-04 — Actualización sin duplicidad:** un mismo evento de entrada o salida no debe producir modificaciones duplicadas en el conteo de disponibilidad.
> 
> **BR-05 — Tratamiento de anomalías:** cuando exista una inconsistencia entre los eventos registrados y el estado de ocupación, el sistema debe identificar la condición y permitir su reconciliación, sin presentar información contradictoria como si estuviera confirmada.

### Constraint(s)

> **Temporal:** la disponibilidad debe actualizarse en tiempo real según lo establecido por la matriz. La latencia máxima admisible y el método de medición están pendientes de definición.
>
> **Consistency:** el mapa y la lista deben reflejar una misma disponibilidad lógica para cada parqueadero.
>
> **Event dependency:** la actualización depende de que los eventos de entrada y salida sean recibidos y procesados correctamente.
>
> **Data integrity:** el procesamiento de eventos no debe generar conteos negativos, incrementos o decrementos duplicados ni estados incompatibles con los registros reconocidos.
>
> **Reconciliation:** las anomalías que afecten la correspondencia entre el estado registrado y la ocupación deben poder identificarse y tratarse.
>
> **Technology independence:** este requisito no establece una tecnología específica para detectar entradas o salidas, transmitir eventos, almacenar información o actualizar las interfaces.

### Assumption(s)

> Los eventos de entrada y salida de bicicletas pueden identificarse y asociarse con el parqueadero correspondiente.
>
> El sistema dispone de información suficiente para determinar la disponibilidad de cada parqueadero.
>
> El mapa y la lista consultan o representan una fuente lógica de disponibilidad común.
>
> Los eventos pueden recibirse y procesarse de forma que sea posible reconocer su aplicación y evitar modificaciones duplicadas.
>
> La expresión «tiempo real» representa una actualización suficientemente oportuna para la operación, aunque su umbral cuantitativo todavía no está definido.
>
> Existen mecanismos operativos para identificar y resolver anomalías de ocupación; su funcionamiento concreto está pendiente de especificación.

### Dependenc(ies)

> **REQ-USR-005:** dependencia declarada en el documento original. Su relación funcional concreta debe verificarse contra su definición.
>
> **REQ-USR-008:** dependencia declarada en el documento original. Su relación funcional concreta debe verificarse contra su definición.
>
> **RNF-PRD-004:** restricción no funcional relacionada según la documentación original. Debe contrastarse su definición y alcance.
>
> **Registro de entradas y salidas:** se requiere información de los eventos que modifican la ocupación.
>
> **Información de parqueaderos:** se requiere conocer la capacidad y el estado de ocupación de cada parqueadero.
>
> **Interfaces de consulta:** el mapa y la lista dependen de la disponibilidad actualizada para presentar información coherente.

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de las condiciones o criterios de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |
| Pérdida o procesamiento tardío de eventos de entrada o salida. | Medium | High | Definir mecanismos verificables de recepción, procesamiento y recuperación de eventos. |
| Procesamiento duplicado de un mismo evento que altere incorrectamente el conteo. | Medium | High | Definir reglas de identificación y tratamiento de eventos repetidos. |
| Diferencias temporales o persistentes entre el mapa y la lista. | Medium | High | Establecer una fuente lógica común y pruebas de consistencia entre ambas representaciones. |
| Eventos concurrentes que produzcan conteos incorrectos. | Medium | High | Definir reglas de precedencia y consistencia para eventos simultáneos. |
| Anomalías de ocupación que no sean detectadas o reconciliadas. | Medium | High | Especificar cómo se identifican las discrepancias y cómo se restablece un estado confiable. |
| Latencia superior a la esperada para una consulta de disponibilidad en tiempo real. | Medium | Medium-High | Definir un umbral cuantitativo y establecer pruebas de rendimiento y actualización. |

### Open Questions

>- ¿Cuál es la latencia máxima admisible entre el registro de una entrada o salida y la actualización visible de la disponibilidad?
>
>- ¿El tiempo de actualización debe medirse desde la detección física del evento, desde su recepción por el sistema o desde su registro confirmado?
>
>- ¿Qué regla debe aplicarse cuando dos o más eventos de entrada o salida se producen simultáneamente en un mismo parqueadero?
>
>- ¿Cómo debe actuar el sistema cuando recibe dos veces el mismo evento?
>
>- ¿Qué comportamiento debe presentarse si el mapa y la lista no pueden actualizarse simultáneamente?
>
>- ¿Qué información debe mostrarse cuando la disponibilidad no puede confirmarse o está pendiente de actualización?
>
>- ¿Qué condiciones constituyen una anomalía de ocupación y qué mecanismo operativo permite reconciliarla?
>
>- ¿Qué evidencia objetiva aceptará el responsable del requisito para comprobar el conteo exacto y la consistencia entre mapa y lista?
>
>- ¿Cómo se relacionan funcionalmente REQ-USR-005 y REQ-USR-008 con este requisito?
>
>- ¿Qué condiciones establece RNF-PRD-004 que puedan afectar la actualización o consulta de disponibilidad?

---

## 3. Priority & Estimation

### Priority model used

**MoSCoW**, tomando como referencia la prioridad consignada en la matriz de requerimientos de usuario. No se ha recalculado mediante una técnica cuantitativa.

### Priority assigned

> **Must Have (Prioridad 1 — Crítica).**
>
> Se conserva la clasificación reportada por la matriz. La disponibilidad fiable es necesaria para que estudiantes y operadores puedan tomar decisiones sobre dónde estacionar. Si el conteo no se actualiza o las interfaces presentan información contradictoria, se pierde el propósito principal de la consulta de disponibilidad.
>
> La prioridad deberá revisarse si la validación de las fuentes modifica el alcance o las dependencias.

### Estimate (confidence)

>**Low**
>
>No se asignan puntos ni horas sin una descomposición técnica y una estimación del equipo.
>
>La estimación presenta baja confianza debido a las siguientes incertidumbres:
>
>- Mecanismo de recepción y procesamiento de eventos de entrada y salida.
>- Estrategia para evitar el procesamiento duplicado de eventos.
>- Reglas de consistencia ante eventos concurrentes.
>- Fuente lógica de disponibilidad utilizada por el mapa y la lista.
>- Latencia máxima exigida para la actualización.
>- Mecanismo de detección y reconciliación de anomalías.
>- Dependencias con REQ-USR-005, REQ-USR-008 y RNF-PRD-004.

---

## 4. Representations

### User Story

**Como** estudiante u operador de un parqueadero de bicicletas,

**Quiero** consultar la disponibilidad actualizada y consistente de los espacios en el mapa y en la lista de parqueaderos,

**Para** decidir dónde estacionar o informar sobre la ocupación con base en datos fiables.

### Acceptance Criteria

#### AC-01 — Actualización después de una entrada

- **Given** que un parqueadero tiene una cantidad conocida de espacios disponibles y el sistema está operativo,
- **When** se registra correctamente la entrada de una bicicleta en ese parqueadero,
- **Then** el sistema debe actualizar la cantidad de espacios disponibles del parqueadero correspondiente, reflejando la ocupación registrada.

#### AC-02 — Actualización después de una salida

- **Given** que un parqueadero tiene una cantidad conocida de espacios ocupados y el sistema está operativo,
- **When** se registra correctamente la salida de una bicicleta,
- **Then** el sistema debe actualizar la cantidad de espacios disponibles del parqueadero correspondiente, reflejando la liberación registrada.

#### AC-03 — Consistencia entre mapa y lista

- **Given** que existe una disponibilidad registrada para un parqueadero,
- **When** un estudiante u operador consulta esa información en el mapa y en la lista,
- **Then** ambas representaciones deben mostrar una cantidad coherente de espacios disponibles para el mismo parqueadero.

#### AC-04 — Actualización ante eventos sucesivos

- **Given** que se registran varias entradas o salidas de bicicletas en un parqueadero,
- **When** el sistema procesa los eventos,
- **Then** la disponibilidad debe reflejar el resultado de los eventos efectivamente registrados, sin omitir ni duplicar sus efectos.

#### AC-05 — Tratamiento de eventos duplicados

- **Given** que el sistema recibe nuevamente un evento de entrada o salida que ya fue procesado,
- **When** intenta procesarlo,
- **Then** no debe aplicar nuevamente el efecto de ese evento sobre el conteo de disponibilidad.

#### AC-06 — Eventos concurrentes

- **Given** que se producen dos o más eventos de entrada o salida en un mismo parqueadero en un intervalo concurrente,
- **When** el sistema los procesa,
- **Then** debe conservar un estado de disponibilidad consistente con los eventos válidamente registrados, sin perder ni duplicar sus efectos.

#### AC-07 — Dependencia o procesamiento no disponible

- **Given** que el sistema no puede recibir, procesar o confirmar un evento de entrada o salida,
- **When** intenta actualizar la disponibilidad,
- **Then** no debe presentar una modificación como confirmada si no puede verificarla, y debe identificar la condición pendiente de resolución.

#### AC-08 — Anomalía de ocupación

- **Given** que se identifica una discrepancia entre los eventos registrados y el estado de ocupación,
- **When** el sistema procesa o presenta esa condición,
- **Then** debe identificar la anomalía y evitar presentar un conteo no verificado como disponibilidad confirmada.

#### AC-09 — Actualización en tiempo real

- **Given** que se registra correctamente un evento de entrada o salida,
- **When** el sistema actualiza la disponibilidad,
- **Then** debe reflejar el cambio dentro del límite temporal establecido para el requisito.

**Nota:** el valor cuantitativo del límite temporal y el punto exacto desde el cual se mide están pendientes de definición. Por tanto, este criterio todavía no puede considerarse completamente verificable.

### Use Case

- **Name:** Sincronizar la disponibilidad de espacios.
- **Primary Actor:** Estudiante / operador.
- **Supporting Actors/Systems:** Servicio o mecanismo de registro de entradas y salidas; servicio de gestión de disponibilidad; mapa de parqueaderos; lista de parqueaderos.
- **Goal:** Mantener actualizada la disponibilidad de espacios a partir de los eventos de entrada y salida y presentarla consistentemente en el mapa y la lista de parqueaderos.
- **Trigger:** Se registra una entrada o salida de bicicleta en un parqueadero, o el estudiante u operador consulta la disponibilidad.
- **Preconditions:**
  - Existe información de los parqueaderos y su capacidad.
  - Los eventos de entrada y salida pueden asociarse con un parqueadero.
  - El sistema dispone de información de ocupación para determinar la disponibilidad.
  - Los componentes necesarios para procesar y consultar la disponibilidad están operativos.

#### Main Flow

1. Se registra un evento de entrada o salida de bicicleta.
2. El sistema recibe el evento y determina el parqueadero al que corresponde.
3. El sistema verifica que el evento sea válido y que no haya sido procesado previamente.
4. El sistema aplica el efecto del evento sobre el estado de ocupación del parqueadero.
5. El sistema actualiza la cantidad de espacios disponibles.
6. El sistema pone la disponibilidad actualizada a disposición de las interfaces de consulta.
7. El mapa y la lista presentan información coherente sobre la disponibilidad del parqueadero.
8. El estudiante u operador consulta la información y puede utilizarla para decidir dónde estacionar.

#### Alternative Flow

- **A1 — Consulta sin eventos recientes:** el estudiante u operador consulta la disponibilidad y el sistema presenta el último estado registrado, siempre que pueda identificarse como información vigente.
- **A2 — Evento repetido:** el sistema identifica que el evento ya fue procesado y evita aplicar nuevamente su efecto.
- **A3 — Eventos concurrentes:** el sistema procesa los eventos aplicando las reglas de consistencia y conserva un estado coherente.
- **A4 — Anomalía detectada:** el sistema identifica la discrepancia y aplica el procedimiento de reconciliación definido.

#### Exception

- **E1 — Evento no disponible:** el evento no puede recibirse o procesarse. El sistema no debe modificar el conteo como si el evento hubiera sido confirmado.
- **E2 — Actualización incompleta:** el sistema no puede actualizar o verificar la disponibilidad. Debe identificar la condición y evitar presentar un resultado no confirmado.
- **E3 — Inconsistencia entre interfaces:** el mapa y la lista no reflejan el mismo estado. La condición debe identificarse y resolverse sin considerar ambas representaciones como correctas.
- **E4 — Reconciliación pendiente:** el sistema detecta una anomalía que no puede resolver automáticamente. La condición debe quedar identificada para su tratamiento.

#### Postcondition

- La disponibilidad del parqueadero refleja los eventos de entrada y salida válidamente registrados.
- El mapa y la lista presentan información coherente sobre esa disponibilidad.
- Los eventos repetidos no producen modificaciones duplicadas.
- Las condiciones que impiden confirmar la disponibilidad quedan identificadas, sin presentar estados contradictorios como información confirmada.

### Flow Diagram

```mermaid
flowchart TD
    A([Inicio]):::mainflow --> B[Registrar entrada o salida de bicicleta]:::mainflow
    B --> C[Recibir evento y determinar parqueadero]:::mainflow
    C --> D{¿Evento válido y no procesado?}:::decision

    D -->|Sí| E[Actualizar estado de ocupación]:::mainflow
    E --> F[Actualizar cantidad de espacios disponibles]:::mainflow
    F --> G[Publicar disponibilidad actualizada]:::mainflow
    G --> H[Actualizar representación en mapa y lista]:::mainflow
    H --> I{¿Información consistente?}:::decision
    I -->|Sí| J[Disponibilidad lista para consulta]:::mainflow
    I -->|No| K[Identificar inconsistencia y gestionar reconciliación]:::exception

    D -->|Evento repetido| L[Evitar aplicar nuevamente el evento]:::alt
    D -->|Evento inválido o no confirmable| M[Identificar condición y conservar estado confirmado]:::exception

    J --> N([Fin]):::mainflow
    K --> N
    L --> N
    M --> N

    classDef mainflow fill:#dceeff,stroke:#2874a6,color:#123;
    classDef decision fill:#e4dfec,stroke:#674ea7,color:#20124d;
    classDef alt fill:#fff2cc,stroke:#bf9000,color:#332;
    classDef exception fill:#f4cccc,stroke:#990000,color:#300;
```

----

## 5. Traceability & Impact

### Backward

> - **Evidence:** la matriz de requerimientos de usuario exige conteo exacto en tiempo real y consistencia entre el mapa y la lista de parqueaderos.
> - **Need:** consultar información fiable y actualizada sobre la disponibilidad de espacios para decidir dónde estacionar.
> - **Requirement:** `REQ-USR-002`.
> - **Linked User Story:** `HU-003`.

### Forward

> **Design:**
>  - Definir la representación lógica del estado de ocupación y disponibilidad de cada parqueadero.
>  - Definir cómo se reciben, identifican y procesan los eventos de entrada y salida.
>  - Establecer reglas de consistencia para eventos concurrentes y repetidos.
>  - Definir cómo el mapa y la lista obtienen y presentan la disponibilidad.
>  - Definir el tratamiento y la reconciliación de anomalías de ocupación.
>  - Establecer el criterio temporal de actualización.
>
>**Implementation:**
>  - Implementar el procesamiento de eventos de entrada y salida.
>  - Implementar la actualización del estado de ocupación y la cantidad de espacios disponibles.
>  - Evitar efectos duplicados por eventos repetidos.
>  - Mantener consistencia ante eventos concurrentes.
>  - Integrar la disponibilidad con el mapa y la lista de parqueaderos.
>  - Gestionar las condiciones de error y las anomalías identificadas.
>
>**Tests:**
>  - Verificar la actualización de disponibilidad después de una entrada.
>  - Verificar la actualización de disponibilidad después de una salida.
>  - Comprobar consistencia entre mapa y lista.
>  - Comprobar el procesamiento de eventos sucesivos.
>  - Comprobar que eventos repetidos no alteren dos veces el conteo.
>  - Comprobar el comportamiento ante eventos concurrentes.
>  - Comprobar el comportamiento cuando no se puede procesar o confirmar un evento.
>  - Verificar la identificación y el tratamiento de anomalías.
>  - Medir la latencia de actualización cuando se defina el umbral temporal.

### Related User Stories

>- `HU-003` — Historia de usuario vinculada directamente al requisito.

### Related Requirements

>- `REQ-USR-005` — dependencia declarada en el documento original; relación funcional pendiente de contrastar.
>- `REQ-USR-008` — dependencia declarada en el documento original; relación funcional pendiente de contrastar.
>- `RNF-PRD-004` — dependencia no funcional declarada en el documento original; alcance pendiente de contrastar.

### Impact Analysis

- [x] **Afecta otros requisitos o historias:** depende de los eventos de entrada y salida y mantiene una relación declarada con REQ-USR-005 y REQ-USR-008. Sus definiciones deben revisarse para confirmar el impacto.
- [x] **Afecta reglas de negocio o procesos operativos:** el conteo de disponibilidad depende del registro de entradas y salidas y del tratamiento de anomalías.
- [ ] **Afecta privacidad, seguridad o tratamiento de datos:** no se identifica un impacto directo nuevo a partir de la información disponible. Debe revisarse si los eventos contienen datos identificables de estudiantes.
- [x] **Afecta interfaces o integraciones:** el mapa y la lista deben reflejar la misma disponibilidad; también existe dependencia de los mecanismos que proporcionan los eventos de acceso.
- [x] **Afecta datos persistidos o migraciones:** requiere mantener o consultar información de ocupación, eventos y disponibilidad. Las modificaciones concretas del modelo de datos están pendientes de diseño.
- [x] **Requiere actualización de ADRs:** deben revisarse las decisiones relacionadas con procesamiento de eventos, consistencia, actualización de interfaces y reconciliación, si existen ADRs que las documenten.
- [x] **Requiere pruebas de regresión:** cualquier cambio en el procesamiento de entradas y salidas o en la disponibilidad puede afectar la información mostrada en el mapa y la lista.

### Impact Analysis — Consideraciones de cambio

>Una modificación en la definición de «tiempo real», las reglas de procesamiento de eventos, el conteo de ocupación o la consistencia entre mapa y lista puede afectar los criterios de aceptación, el diseño, la implementación y las pruebas.
>
>Los cambios en el registro de entradas y salidas también deben evaluarse frente a los requisitos que producen o consumen esos eventos, especialmente `REQ-USR-005` y `REQ-USR-008`.

---
## 6. Validation

### Quality Gate

- [x] **Valid:** expresa una necesidad respaldada por la matriz: mantener un conteo exacto de disponibilidad en tiempo real y consistencia entre mapa y lista.
- [ ] **Clear / Unambiguous:** el comportamiento general está definido, pero «tiempo real», «actualizada» y las reglas para eventos concurrentes requieren umbrales y condiciones explícitas.
- [x] **Atomic:** describe una capacidad coherente: mantener y presentar la disponibilidad de espacios a partir de eventos de entrada y salida. La actualización del conteo y su representación en las interfaces son partes del mismo resultado funcional.
- [x] **Necessary:** permite tomar decisiones de estacionamiento con información fiable y evita que el usuario se base en datos contradictorios o desactualizados.
- [ ] **Feasible:** la viabilidad depende de las decisiones sobre recepción de eventos, consistencia, concurrencia, interfaces y reconciliación. También debe verificarse la exigencia temporal.
- [ ] **Verifiable:** los criterios propuestos permiten diseñar pruebas observables, pero el cumplimiento de «tiempo real» no puede medirse objetivamente hasta definir un umbral y un método de medición.
- [ ] **Consistent:** no se ha contrastado todavía la relación funcional con REQ-USR-005, REQ-USR-008 y RNF-PRD-004 ni con las decisiones arquitectónicas aprobadas.
- [ ] **Complete enough:** se han concretado los escenarios principales, pero siguen pendientes las reglas de precedencia, duplicidad, anomalías, latencia y disponibilidad no confirmada.
- [x] **Traceable:** conserva el vínculo con la evidencia de la matriz y la historia de usuario HU-003, además de las dependencias declaradas en el documento original.

### Estado de validación

**Draft — En revisión.**

El requisito cuenta con una estructura documental desarrollada, reglas de negocio propuestas, criterios de aceptación específicos, un caso de uso, trazabilidad e identificación de impactos.

No se considera formalmente aprobado. Antes de avanzar a una validación definitiva deben resolverse las preguntas abiertas, contrastarse las dependencias con sus documentos fuente y acordarse las condiciones medibles de actualización en tiempo real.

La definición técnica de mecanismos de detección, procesamiento, sincronización y reconciliación corresponde a las etapas de diseño y a las decisiones arquitectónicas pertinentes.
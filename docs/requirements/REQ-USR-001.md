# REQ-USR-001 — Validación de acceso ágil e inicio de custodia
| | |
|---|---|
| **Status** | Diferido — fuera de alcance de la Entrega Final (ver `ADR-0009`) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez|
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-002 |

> **⚠️ Requisito diferido.** `REQ-USR-001` (validación de acceso en portería) queda **fuera del alcance de la Entrega Final** por el plazo disponible y la ausencia de hardware de portería (ver `ADR-0009`). **No se elimina**: sigue siendo una necesidad válida de la matriz, marcada para una iteración posterior. El **inicio de la custodia** de la bicicleta se maneja en esta entrega mediante `REQ-USR-003` (inicio de monitoreo) y su **cierre** mediante `REQ-USR-004`. El título se alineó al de la Matriz de Requerimientos de Usuario.

## 1. Overview

**Requirement Statement**
> El sistema debe permitir registrar el ingreso de una bicicleta e iniciar su custodia mediante una validación de acceso que finalice en un máximo de 1,5 segundos, confirme el registro al usuario y evite que una misma bicicleta mantenga estancias activas simultáneas en parqueaderos distintos.

**Type:** Functional
> Clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

**Source / Evidence**
> La matriz de requerimientos de usuario describe el registro rápido en el acceso, la confirmación en el teléfono, el límite de 1,5 s y la prevención de doble estancia activa.

**Need**
> Iniciar una estancia de custodia de forma rápida, inequívoca y consistente.

**Value / Rationale**
> Reduce filas y evita registros duplicados o estados incompatibles.

---

## 2. Context

**Business Rule(s)**
> BR-01: Toda bicicleta registrada en el sistema debe estar asociada a una única estancia de custodia activa. Una misma bicicleta no puede mantener más de una estancia activa simultáneamente, independientemente del parqueadero en el que se encuentre.
>
> BR-02: El sistema debe validar que no exista una estancia activa asociada a la bicicleta antes de permitir el registro de un nuevo ingreso. Si ya existe una estancia vigente, debe rechazar la operación e informar la condición al usuario.
>
> BR-03: El sistema solo debe confirmar el inicio de una estancia cuando el registro haya sido creado y su estado haya quedado correctamente establecido. No debe informar al usuario que el ingreso fue exitoso si la operación no pudo completarse o verificarse.
>
> BR-04: La confirmación del registro debe estar dirigida al estudiante asociado a la operación y corresponder a la estancia efectivamente creada.

**Constraint(s)**

> Restricción temporal: La validación de acceso y el registro de ingreso deben completarse en un tiempo máximo de 1,5 segundos, de acuerdo con el límite establecido en la matriz de requerimientos de usuario. El punto exacto de inicio y finalización de esta medición requiere definición.
>
> Restricción de disponibilidad: La capacidad de registrar una estancia debe estar disponible mientras el servicio de acceso se encuentre operativo. Una interrupción del servicio no debe producir registros incompletos ni confirmaciones de operaciones no realizadas.
>
> Restricción de consistencia: La asociación entre bicicleta y estancia debe conservar su integridad, evitando que una misma bicicleta tenga estancias activas simultáneas en diferentes parqueaderos, incluso cuando se produzcan solicitudes concurrentes.
>
> Restricción de independencia tecnológica: Este requisito no establece un mecanismo específico de identificación, protocolo de comunicación ni tecnología de validación. Estas decisiones deberán justificarse mediante los artefactos de diseño y ADR correspondientes.
>
>Restricción de alcance: La validación de acceso y el inicio de custodia deben diferenciarse de la supervisión periódica de presencia y de la generación de alertas, responsabilidades contempladas en REQ-USR-003. La delimitación de ambos flujos deberá mantenerse coherente con el alcance funcional aprobado del proyecto.

**Assumption(s)**

> Se asume que cada bicicleta dispone de algún mecanismo o identificador que permita distinguirla inequívocamente de las demás bicicletas registradas en el sistema. El mecanismo concreto permanece pendiente de definición técnica.
>
> Se asume que el estudiante dispone de una identidad reconocible por el sistema y que esta puede asociarse con la bicicleta y la estancia correspondiente.
>
> Se asume que existe un medio de comunicación con el dispositivo del estudiante para entregar la confirmación del registro, aunque el canal y su comportamiento ante fallos todavía no están definidos.
>
> Se asume que el sistema puede consultar y mantener información actualizada sobre las estancias activas de las bicicletas, incluyendo aquellas registradas en diferentes parqueaderos.
>
> Se toma como límite operativo inicial un máximo de 1,5 segundos para completar la validación y el registro, sujeto a que se establezcan las condiciones y el método de medición para su verificación.

**Dependenc(ies)**

> RNF-PRD-001: Requisito no funcional de producto relacionado con las condiciones de operación del sistema, según la matriz de requerimientos.
>
> RNF-PRD-004: Requisito no funcional de producto relacionado con las condiciones de operación del sistema, según la matriz de requerimientos.
>
> Mecanismo de identificación de la bicicleta que permita realizar consultas y evitar asociaciones duplicadas.
>
> Mecanismo de identificación del estudiante para asociarlo con la estancia de custodia.
>
> Servicio de persistencia y consulta de estancias activas que garantice la consistencia de los registros.
>
> Servicio o canal de comunicación con el dispositivo del estudiante para entregar la confirmación del ingreso.

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
|El mecanismo de identificación no permite distinguir inequívocamente una bicicleta de otra. | Medium | High | Validar la unicidad del identificador y definir pruebas de identificación antes de aprobar la solución técnica. |
|Dos solicitudes concurrentes generan estancias activas para una misma bicicleta en parqueaderos diferentes.|Medium| High |Garantizar la unicidad de la estancia activa mediante controles de consistencia y validaciones ante operaciones concurrentes.|
|La validación y el registro superan el límite máximo de 1,5 segundos bajo condiciones reales de operación.|Medium|High|Definir un método de medición y ejecutar pruebas de rendimiento bajo condiciones normales y de concurrencia.|
|Una falla del servicio de comunicación impide entregar la confirmación al teléfono del estudiante, aunque el registro se haya completado.|Medium|Medium-High|Diferenciar el resultado del registro del estado de entrega de la confirmación y registrar los fallos de notificación sin alterar una estancia creada correctamente.|
|Una interrupción del servicio durante el registro produce un estado incompleto o una confirmación incorrecta.|Medium|High|Garantizar la consistencia de la operación y verificar el estado persistido antes de comunicar un resultado exitoso.|
|Se producen inconsistencias entre el inicio de custodia de REQ-USR-001 y el inicio del monitoreo definido en REQ-USR-003.|Medium|High|Establecer claramente la responsabilidad de cada requisito y definir un único flujo coherente de creación y activación de la estancia o sesión.|

**Open Questions**

> ¿Cuál será el mecanismo de identificación del estudiante y de la bicicleta? ¿Se utilizará un identificador común para relacionar ambos registros?
>
> ¿Desde qué evento hasta qué evento debe medirse el límite de 1,5 segundos? ¿Incluye la confirmación enviada al teléfono o únicamente la validación y creación del registro?
>
> ¿Cómo debe comportarse el sistema cuando dos solicitudes de ingreso para una misma bicicleta se procesan simultáneamente desde parqueaderos diferentes?
>
> ¿Qué comportamiento debe adoptar el sistema cuando el registro de la estancia se completa correctamente, pero el canal de notificación no está disponible?
>
> ¿Qué evidencia objetiva se utilizará para demostrar que se cumple el límite de 1,5 segundos y que no se producen estancias activas duplicadas?
>
> ¿Cuál es el alcance definitivo de REQ-USR-001 frente a REQ-USR-003? En particular, ¿REQ-USR-001 conserva la responsabilidad de iniciar la custodia y REQ-USR-003 se encarga de supervisarla, o el inicio y cierre de la sesión quedan completamente integrados en REQ-USR-003?
>
> ¿Cuáles son las responsabilidades específicas de RNF-PRD-001 y RNF-PRD-004 y cómo condicionan la implementación de este requisito?
>
> ¿Qué evidencia formal de elicitación se anexará para cerrar la validación con los interesados?

---


## 3. Priority & Estimation

**Priority model used:** MoSCoW

**Priority assigned:**

> **Must Have (Prioridad 1 — Crítica).** Se conserva la clasificación establecida en la matriz de requerimientos de usuario. La validación de acceso y el inicio de custodia constituyen una etapa fundamental del proceso de protección de bicicletas, ya que permiten establecer una asociación inequívoca entre el estudiante, la bicicleta y la estancia correspondiente. Sin esta capacidad, el sistema no podría garantizar un registro inicial consistente ni proporcionar una base confiable para las etapas posteriores de supervisión y alerta contempladas en REQ-USR-003. Por esta razón, se considera una funcionalidad indispensable para el funcionamiento del sistema y no una capacidad complementaria.

**Estimate (confidence):** Low

> Aunque el objetivo funcional, las condiciones de registro y las principales restricciones están identificadas, todavía existe incertidumbre sobre el mecanismo de identificación del estudiante y la bicicleta, la estrategia para prevenir estancias activas simultáneas, el comportamiento ante solicitudes concurrentes y las condiciones de medición del límite de 1,5 segundos. Asimismo, deben definirse las dependencias técnicas y los mecanismos de confirmación al usuario. Por estas razones, se mantiene un nivel de confianza bajo y no se asignan puntos ni horas hasta contar con una descomposición técnica suficiente y una estimación del equipo.

---

## 4. Representations

### 4.1 User Story

> **Como** estudiante biciusuario de la Universidad Nacional de Colombia  
> **Quiero** validar mi ingreso y registrar la estancia de custodia de mi bicicleta de forma rápida, inequívoca y consistente.  
> **Para** reducir los tiempos de acceso, evitar registros duplicados y garantizar que mi bicicleta quede correctamente asociada a mi estancia.

*Verificación: la historia expresa la necesidad de registrar el ingreso y establecer una estancia de custodia de manera rápida y consistente, sin imponer un mecanismo de identificación o una solución tecnológica específica.*

### 4.2 Acceptance Criteria

**Scenario 1 — Validación de acceso e inicio de custodia**

> **Given** un estudiante que cumple las condiciones de identificación, una bicicleta reconocible por el sistema y un servicio de acceso operativo, sin que exista otra estancia activa asociada a esa bicicleta.
>
> **When** el estudiante solicita registrar el ingreso de su bicicleta en el parqueadero.
>
> **Then** el sistema valida la solicitud, crea una estancia de custodia asociada al estudiante y a la bicicleta, establece su estado como "Activa" y confirma el registro al usuario, completando la operación dentro del límite máximo de 1,5 segundos establecido.

**Scenario 2 — Prevención de estancias activas duplicadas**

> **Given** una bicicleta que ya tiene una estancia de custodia activa en cualquier parqueadero del sistema.
>
> **When** se intenta registrar un nuevo ingreso para esa misma bicicleta.
>
> **Then** el sistema rechaza la solicitud, informa que ya existe una estancia activa y conserva íntegramente el registro vigente, sin generar una nueva estancia.

**Scenario 3 — Identificación inválida o insuficiente**

> **Given** un estudiante o una bicicleta cuya identificación no puede validarse correctamente.
>
> **When** el estudiante solicita registrar el ingreso.
>
> **Then** el sistema rechaza la operación, informa que no fue posible validar los datos y evita crear una estancia incompleta o asociada incorrectamente.

**Scenario 4 — Falla durante la creación o persistencia del registro**

> **Given** un estudiante y una bicicleta que cumplen las condiciones de ingreso, pero ocurre un error durante la creación o persistencia de la estancia.
>
> **When** el sistema intenta completar el registro.
>
> **Then** el sistema informa que el registro no pudo completarse, evita confirmar un ingreso no persistido y garantiza que no quede una estancia parcialmente creada o en un estado inconsistente.

**Scenario 5 — Servicio de notificaciones no disponible**

> **Given** una solicitud de ingreso cuyo registro de custodia se ha completado correctamente, pero el canal de notificaciones no está disponible.
>
> **When** el sistema intenta enviar la confirmación al teléfono del estudiante.
>
> **Then** el sistema conserva la estancia correctamente registrada, documenta el fallo de entrega y no declara que la confirmación fue recibida por el usuario.

**Scenario 6 — Solicitudes concurrentes para una misma bicicleta**

> **Given** una bicicleta que no tiene ninguna estancia activa y dos solicitudes de ingreso que intentan registrarla simultáneamente en parqueaderos diferentes.
>
> **When** ambas solicitudes son procesadas por el sistema.
>
> **Then** el sistema permite como máximo una creación de estancia activa para esa bicicleta, rechaza la solicitud concurrente que no pueda cumplir la condición de unicidad e informa el resultado correspondiente, preservando la consistencia de los registros.

**Scenario 7 — Tiempo máximo de validación y registro**

> **Given** un estudiante y una bicicleta que cumplen las condiciones de ingreso, con los servicios y dependencias necesarios disponibles.
>
> **When** el estudiante solicita registrar el ingreso de su bicicleta.
>
> **Then** el sistema completa la validación y creación del registro de custodia en un tiempo máximo de 1,5 segundos, conforme al método de medición que se establezca para verificar este límite.

*Nota de validación: el alcance exacto de los 1,5 segundos debe contrastarse con la definición original de la matriz. En particular, debe determinarse si el límite incluye la entrega efectiva de la confirmación al teléfono o únicamente el procesamiento y registro de la estancia.*

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Validar acceso rápido e iniciar custodia |
| **Primary Actor** | Estudiante biciusuario |
| **Supporting Actors / Systems** | Servicio de acceso; servicio de identificación; servicio de persistencia; servicio de notificaciones |
| **Goal** | Validar el ingreso de una bicicleta, crear una estancia de custodia única y confirmar el registro al estudiante en un máximo de 1,5 segundos. |
| **Trigger** | El estudiante solicita registrar el ingreso de su bicicleta en el parqueadero. |
| **Precondition** | El estudiante dispone de una identidad verificable, la bicicleta puede identificarse y el servicio de acceso se encuentra operativo. |
| **Postcondition** | Existe una estancia de custodia activa asociada inequívocamente al estudiante y a la bicicleta, disponible para las etapas posteriores del proceso de custodia. |

**Main Flow**

1. El estudiante se presenta en el acceso del parqueadero y solicita registrar el ingreso de su bicicleta.
2. El sistema recibe la solicitud e inicia el proceso de validación.
3. El sistema verifica la identidad del estudiante y la identificación de la bicicleta.
4. El sistema consulta si la bicicleta tiene una estancia de custodia activa en algún parqueadero.
5. Si no existe una estancia activa, el sistema autoriza la creación del nuevo registro.
6. El sistema crea la estancia de custodia y la asocia con el estudiante y la bicicleta.
7. El sistema verifica que el registro haya quedado correctamente persistido y con estado "Activa".
8. El sistema confirma el registro al estudiante mediante el canal de notificación disponible.
9. El proceso finaliza con la estancia de custodia registrada y disponible para la siguiente etapa del sistema.

**Alternative Flow**

> **A1 — Bicicleta con estancia activa:** Si el sistema detecta que la bicicleta ya tiene una estancia activa, rechaza la nueva solicitud e informa al estudiante que existe un registro vigente. No modifica la estancia anterior.

> **A2 — Identificación no válida:** Si la identidad del estudiante o la identificación de la bicicleta no puede verificarse, el sistema rechaza la solicitud e informa la causa, sin crear una estancia.

> **A3 — Solicitudes concurrentes:** Si otra solicitud crea una estancia activa para la misma bicicleta antes de completar el registro actual, el sistema rechaza la operación que no pueda satisfacer la condición de unicidad.

**Exception**

> **E1 — Fallo de persistencia:** Si ocurre un error durante la creación del registro, el sistema evita confirmar el ingreso y garantiza que no quede una estancia parcialmente creada o inconsistente.

> **E2 — Servicio de notificaciones no disponible:** Si el registro se completa correctamente, pero falla el envío de la confirmación, el sistema conserva la estancia activa y registra el fallo de entrega sin declarar que el estudiante recibió la notificación.

> **E3 — Tiempo máximo excedido:** Si la validación y el registro superan el límite de 1,5 segundos, el sistema registra el incumplimiento para su análisis. No debe generar confirmaciones de éxito sin verificar el resultado de la operación.

**Postcondition**

> La bicicleta queda asociada a una única estancia de custodia activa y al estudiante correspondiente. El registro queda disponible para las etapas posteriores de supervisión de presencia y monitoreo contempladas en REQ-USR-003. No se generan estancias activas duplicadas ni se confirma una operación que no haya sido completada correctamente.

### 4.4 Flow Diagram

```mermaid
flowchart TD
    A([Trigger: estudiante solicita registrar el ingreso]) --> B["1. Recibir solicitud e iniciar validación"]
    B --> C["2. Validar identidad del estudiante y de la bicicleta"]
    C --> D{"¿Identificaciones válidas?"}

    D -- "No" --> X["ALTERNATIVA A2: rechazar solicitud e informar causa"]
    X --> Z([Fin: sin estancia creada])

    D -- "Sí" --> E["3. Consultar estancias activas de la bicicleta"]
    E --> F{"¿Existe estancia activa?"}

    F -- "Sí" --> Y["ALTERNATIVA A1: rechazar ingreso e informar registro vigente"]
    Y --> Z

    F -- "No" --> G["4. Autorizar creación de estancia"]
    G --> H["5. Crear estancia y asociar estudiante y bicicleta"]
    H --> I{"¿Registro persistido correctamente?"}

    I -- "No" --> J["EXCEPCIÓN E1: registrar fallo y preservar consistencia"]
    J --> Z

    I -- "Sí" --> K{"¿Se conserva la unicidad de la estancia?"}
    K -- "No" --> L["ALTERNATIVA A3: rechazar solicitud concurrente"]
    L --> Z

    K -- "Sí" --> M["6. Establecer estado 'Activa'"]
    M --> N{"¿Se cumple el límite de 1,5 segundos?"}

    N -- "No" --> O["EXCEPCIÓN E3: registrar incumplimiento temporal"]
    O --> P["Verificar resultado real del registro"]
    N -- "Sí" --> Q["7. Preparar confirmación al estudiante"]
    P --> Q

    Q --> R{"¿Canal de notificación disponible?"}
    R -- "Sí" --> S["8. Enviar confirmación del registro"]
    R -- "No" --> T["EXCEPCIÓN E2: registrar fallo de entrega"]

    S --> U([Fin: estancia activa registrada])
    T --> U

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;

    class B,C,E,G,H,M,P,Q,S mainflow;
    class X,Y,L alt;
    class J,O,T exception;
```

---

## 5. Traceability & Impact

### Backward — why does this requirement exist?

> **Evidence:** La matriz de requerimientos de usuario describe la necesidad de validar el ingreso de bicicletas de manera rápida, confirmar el registro al estudiante mediante su teléfono, completar la operación en un máximo de 1,5 segundos y evitar que una misma bicicleta mantenga estancias activas simultáneas en parqueaderos diferentes.

> **Need:** Iniciar una estancia de custodia de forma rápida, inequívoca y consistente, garantizando que la bicicleta quede correctamente asociada al estudiante y que el ingreso no genere registros duplicados.

> **Requirement:** `REQ-USR-001` — Validar acceso rápido e iniciar custodia.

> **Linked User Story:** `HU-002` — Historia de usuario relacionada con el registro y la custodia de la bicicleta.

### Forward — what will this affect?

> **Design:** El diseño de los componentes responsables de validar la identidad del estudiante y de la bicicleta, gestionar las solicitudes de ingreso, consultar las estancias activas y crear nuevos registros de custodia. También condicionará el diseño de los mecanismos de consistencia y control de concurrencia para evitar estancias activas duplicadas.

> **Implementation:** La implementación del flujo de validación de acceso, la asociación entre estudiante, bicicleta y estancia, la persistencia de los registros y la integración con el servicio de notificaciones para confirmar el ingreso.

> **Tests:** Se deberán derivar pruebas funcionales y de integración para validar el registro correcto, el rechazo de solicitudes duplicadas, la identificación inválida, los errores de persistencia, la concurrencia entre parqueaderos, la entrega de confirmaciones y el cumplimiento del límite de 1,5 segundos.

> **Related Requirement:** `REQ-USR-003` — Supervisión de presencia de la bicicleta y alerta por posible ausencia no autorizada. Este requisito recibe como contexto la estancia de custodia iniciada mediante REQ-USR-001 y desarrolla la etapa posterior de supervisión y monitoreo.

### Related User Stories

- `HU-002` — Historia de usuario asociada al proceso de ingreso y custodia de la bicicleta.

### Related Requirements

- `REQ-USR-003` — Supervisar la presencia de la bicicleta y alertar ante una posible ausencia no autorizada. Representa una etapa posterior del proceso de custodia.
- `RNF-PRD-001` — Requisito no funcional de producto relacionado con las condiciones de operación, según la matriz original.
- `RNF-PRD-004` — Requisito no funcional de producto relacionado con las condiciones de operación, según la matriz original.

### Impact Analysis

- [x] **¿Afecta otros requisitos o historias?** La creación de la estancia proporciona el contexto necesario para la etapa de supervisión definida en REQ-USR-003.
- [x] **¿Afecta reglas de negocio o procesos operativos?** Establece las condiciones de identificación, registro, unicidad y activación de una estancia de custodia.
- [x] **¿Afecta privacidad, seguridad o tratamiento de datos?** Requiere asociar información del estudiante, la bicicleta y su estancia, por lo que deben considerarse los controles de acceso y protección de datos personales.
- [x] **¿Afecta interfaces o integraciones externas?** Requiere integración con los mecanismos de identificación y el servicio de notificaciones al estudiante.
- [x] **¿Afecta datos persistidos o migraciones?** Introduce o utiliza registros persistentes de estancias de custodia y sus asociaciones con estudiantes y bicicletas.
- [x] **¿Requiere actualización de ADRs?** Las decisiones sobre identificación, persistencia, consistencia y control de concurrencia deberán contrastarse con los ADRs existentes y actualizarse si corresponde.
- [x] **¿Requiere pruebas de regresión?** Los cambios en el registro de estancias pueden afectar la supervisión posterior y la gestión de sesiones definidas en REQ-USR-003.

> Si cambia el mecanismo de identificación, la política de unicidad, el límite temporal de 1,5 segundos o el proceso de confirmación, también podrían requerir modificaciones las reglas de negocio, los criterios de aceptación, el diseño de los componentes involucrados y las pruebas correspondientes. Asimismo, cualquier cambio en la estructura o el estado de las estancias deberá evaluarse frente a su impacto en REQ-USR-003, garantizando que ambas etapas mantengan una transición consistente.

---

## 6. Validation — Quality Gate

- [x] **Valid?** El requisito expresa una necesidad respaldada por la matriz de requerimientos de usuario: validar el ingreso, registrar la estancia de custodia, confirmar la operación al estudiante y evitar estancias activas simultáneas.

- [ ] **Clear / Unambiguous?** El comportamiento principal está definido, pero todavía deben precisarse el mecanismo de identificación, el alcance temporal de los 1,5 segundos y las condiciones bajo las cuales se considera completada la confirmación al usuario.

- [x] **Atomic?** El requisito representa una capacidad funcional coherente: validar el ingreso e iniciar una estancia de custodia. La identificación, la persistencia, la prevención de duplicados y la confirmación constituyen partes necesarias de un mismo proceso.

- [x] **Necessary?** Sin esta capacidad, el sistema no podría establecer correctamente el registro inicial de custodia ni proporcionar una asociación confiable entre el estudiante, la bicicleta y su estancia. Además, constituye la etapa previa necesaria para la supervisión posterior contemplada en REQ-USR-003.

- [ ] **Feasible?** La funcionalidad es técnicamente viable en términos conceptuales, pero requiere validar el cumplimiento del límite de 1,5 segundos, la identificación inequívoca de las bicicletas y la prevención de registros duplicados bajo solicitudes concurrentes.

- [x] **Verifiable?** Los criterios de aceptación permiten comprobar comportamientos observables, como la creación de una estancia activa, el rechazo de registros duplicados, la conservación de la integridad ante errores y el cumplimiento del límite temporal de 1,5 segundos, una vez definido su método de medición.

- [ ] **Consistent?** La separación funcional respecto a REQ-USR-003 está establecida y no existe una duplicidad intencional entre ambos requisitos. Sin embargo, todavía debe verificarse la compatibilidad con los RNF asociados, los ADRs aprobados y el resto del catálogo de requisitos.

- [ ] **Complete enough?** El requisito cuenta con reglas de negocio, restricciones, supuestos, dependencias, riesgos, criterios de aceptación y representaciones funcionales. No obstante, permanecen abiertas decisiones sobre identificación, medición del tiempo de respuesta, concurrencia y confirmación de ingreso.

- [x] **Traceable?** El requisito conserva su vínculo con la matriz de requerimientos de usuario y HU-002. También establece su relación funcional con REQ-USR-003, que representa la etapa posterior de supervisión de presencia.

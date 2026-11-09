# REQ-USR-003 — Alerta temprana por retiro o ausencia no autorizada
| | |
|---|---|
| **Status** | Draft |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez|
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-002 |

> **Requisito capstone del proyecto.** Absorbe el inicio y cierre de la custodia de la bicicleta, dado que `REQ-USR-001` (validación de acceso en portería) queda diferido para la Entrega Final (ver `ADR-0009`).


## 1. Overview

**Requirement Statement**
> El sistema deberá permitir que un estudiante biciusuario de la Universidad Nacional de Colombia registre el ingreso de su bicicleta en la zona de parqueo, supervise su presencia de forma periódica y reciba una alerta oportuna si la bicicleta deja de detectarse durante tres comprobaciones consecutivas sin autorización de salida. Además, el estudiante deberá poder finalizar voluntariamente el monitoreo antes de retirar la bicicleta.

**Type:** Functional
>(Clasificado con el Filtro de Tecnología Perfecta del curso: aun con una computadora perfecta, velocidad infinita, memoria ilimitada y cero fallos, el estudiante seguiría necesitando iniciar la custodia de su bicicleta, saber si sigue presente, recibir una alerta oportuna ante una posible ausencia no autorizada y cerrar el monitoreo al retirarse. Por eso sigue siendo funcional.)*

**Source / Evidence**
> Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-003, Prioridad 1 - Crítica / Must Have): *"Como estudiante biciusuario, quiero recibir una notificación de alerta inmediata si mi bicicleta deja de ser detectada mientras mi sesión de parqueo sigue activa, para reaccionar a tiempo ante un posible retiro no autorizado"*. Historia de Usuario `HU-002` y documento base `3-user-stories-ia-assist.docx`. La evidencia describe el flujo de registro de la bicicleta, la generación de un identificador único y temporal de sesión, las verificaciones periódicas de presencia, la alerta tras tres intentos consecutivos fallidos y la solicitud de salida para desactivar alertas.
>
> *(Origen histórico: este requisito consolida el antiguo artefacto legacy `REQ-01 / UH-2` del set de documentos previo —hoy conservado solo como respaldo en `delete/docs/`—, ahora reescrito bajo el esquema de IDs vigente de la matriz: `REQ-USR-003` / `HU-002`.)*

**Need**
> Saber si la bicicleta continúa presente en la zona de parqueo y recibir una alerta oportuna cuando deje de detectarse sin autorización, evitando falsas alarmas una vez que el estudiante finaliza voluntariamente la sesión de monitoreo.

**Value / Rationale**
> Este requisito reduce la incertidumbre del estudiante sobre la seguridad de su bicicleta mientras asiste a sus actividades académicas y le permite reaccionar de inmediato ante un posible retiro no autorizado. También evita que el sistema convierta una lectura técnica o un cierre voluntario en una conclusión falsa de robo.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> BR-01: Toda bicicleta bajo monitoreo debe estar asociada a un único estudiante identificado y a una única sesión activa con un identificador temporal único. Una misma bicicleta no puede tener más de una sesión activa simultáneamente.
>
> BR-02: La alerta por posible ausencia se genera únicamente cuando la bicicleta no es detectada durante tres comprobaciones periódicas consecutivas, mientras la sesión de monitoreo esté activa y el punto de detección esté operativo.
>
> BR-03: Cuando el estudiante solicita y confirma la finalización de la sesión de monitoreo, no se deben realizar nuevas verificaciones ni emitir alertas de ausencia para esa sesión.
>
> BR-04: Un fallo técnico o una interrupción del punto de lectura no debe contabilizarse como ausencia de la bicicleta ni disparar una alerta de retiro no autorizado.

**Constraint(s)**
> Restricción de observación física: el sistema solo puede observar si la bicicleta es detectada o no dentro de la zona de cobertura del parqueadero; una ausencia de lectura no demuestra por sí sola que la bicicleta haya sido robada o retirada del campus.
>
> Restricción legal y normativa (privacidad): el tratamiento de datos personales del estudiante y de su sesión de parqueo debe cumplir con la Ley 1581 de 2012, el Decreto 1377 de 2013 y las políticas internas de privacidad de la Universidad Nacional de Colombia.
>
> Restricción de alcance del proyecto: como no se implementará REQ-USR-001 como módulo separado de control de acceso rápido en portería, el inicio y cierre de la sesión de custodia quedan dentro del flujo de este requisito.

**Assumption(s)**
> Se asume que cada bicicleta participante cuenta con un elemento identificador detectable por el punto de parqueadero dentro de su área de cobertura habitual.
>
> Se asume que el estudiante dispone de un medio de identificación previa y de un dispositivo activo para recibir notificaciones de confirmación y alerta.
>
> Se toma como regla operativa inicial un intervalo de 30 segundos entre verificaciones y un umbral de 3 lecturas fallidas consecutivas para disparar la alerta, sujeto a validación en el entorno real del biciparqueadero.
>
> Se asume que el estudiante solicitará finalizar el monitoreo antes de retirar físicamente la bicicleta.

**Dependenc(ies)**
> Mecanismo de autenticación del estudiante antes de asociar la bicicleta a la sesión.
>
> Infraestructura de detección de presencia instalada en el biciparqueadero con capacidad de reportar su salud operativa.
>
> Servicio o canal externo para envío de notificaciones al estudiante.
>
> Almacenamiento consistente de la asociación entre usuario, bicicleta, identificador temporal y estado de la sesión activa.

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| La bicicleta deja de detectarse por obstrucción física o interferencia ambiental aunque no se haya movido. | Medium | High | Requerir tres lecturas fallidas consecutivas antes de alertar y redactar el mensaje como “Posible ausencia detectada / bicicleta no detectada”. |
| Una caída o falla de comunicación del punto de lectura se interpreta como ausencia de la bicicleta. | Medium | High | Registrar un estado de “Error de lectura” sin incrementar el contador de ausencias. |
| El servicio de notificaciones falla justo cuando se genera la alerta. | Medium | Medium-High | Registrar el fallo de entrega sin declarar que la notificación fue entregada. |
| El estudiante finaliza la sesión cuando ya existe una alerta pendiente. | Medium | Medium | Cancelar la alerta pendiente al confirmar la finalización. |
| El identificador único y temporal de sesión se expone o usa sin control. | Low-Medium | High | Garantizar unicidad, imprevisibilidad y vigencia limitada de la sesión activa. |

**Open Questions**
> ¿Qué mecanismo de autenticación del estudiante y qué canal de notificación se usarán en la versión final?
>
> ¿El intervalo de 30 segundos y el umbral de 3 fallos consecutivos son definitivos tras pruebas de campo?
>
> ¿La alerta debe repetirse si la ausencia continúa después de la primera notificación?
>
> ¿El identificador temporal solo tiene un valor informativo o se exigirá validarlo para autorizar la salida del monitoreo?
>
> ¿Cómo se recuperan los estados activos y los contadores si el sistema o el punto de lectura se reinician?
>
> ¿Qué evidencia formal de elicitación se anexará para cerrar la validación con interesados?

---

## 3. Priority & Estimation

**Priority model used:** MoSCoW

**Priority assigned:**
> Debido a que la detección temprana de una posible ausencia no autorizada y la notificación oportuna constituyen el núcleo de valor de seguridad para el estudiante, hemos asignado prioridad Must Have (Prioridad 1 — Crítica). Esto implica postergar otras funcionalidades complementarias para iteraciones posteriores. Consideramos Should Have, pero no lo usamos porque sin esta capacidad el sistema perdería su función principal de custodia y alerta en los biciparqueaderos.

**Estimate (confidence):** Low
> El flujo, las reglas de negocio y los estados del sistema están relativamente claros, pero sigue habiendo incertidumbre sobre el canal de notificación, el mecanismo de autenticación y la validación en campo del umbral de detección. Por eso la estimación tiene un nivel de confianza bajo.

---

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> **Como** estudiante  
> **Quiero** conocer oportunamente una posible retirada no autorizada sin recibir falsas alarmas.  
> **Para** mejora la capacidad de reacción y la confianza en el monitoreo.

*Verificación: la historia expresa la necesidad de monitorización y alerta, sin prescribir una solución técnica específica.*

### 4.2 Acceptance Criteria

**Scenario 1 — Registro de bicicleta e inicio de sesión de monitoreo**
> **Given** un estudiante autenticado, una bicicleta sin otra sesión activa y un punto de detección operativo en el biciparqueadero.
> **When** el estudiante asegura la bicicleta y solicita iniciar el monitoreo.
> **Then** el sistema asocia la bicicleta con el estudiante, genera un identificador único y temporal de sesión, cambia el estado a “En monitoreo” y envía una confirmación al usuario.

**Scenario 2 — Presencia confirmada y reinicio del contador de fallos**
> **Given** una sesión activa con 0, 1 o 2 lecturas fallidas previas.
> **When** la verificación periódica detecta la presencia de la bicicleta.
> **Then** el sistema confirma la presencia, reinicia el contador de fallos consecutivos a cero, mantiene el estado “En monitoreo” y no emite alerta alguna.

**Scenario 3 — Alerta tras tres intentos consecutivos sin detección**
> **Given** una sesión activa y un punto de detección operativo.
> **When** la bicicleta no es detectada durante tres verificaciones periódicas consecutivas.
> **Then** el sistema registra la incidencia, cambia el estado a “Posible ausencia detectada” e inicia la entrega de una alerta en un máximo de 10 segundos al estudiante.

**Scenario 4 — Finalización voluntaria del monitoreo**
> **Given** un estudiante con una sesión activa.
> **When** solicita finalizar el monitoreo antes de retirar la bicicleta y el sistema confirma la solicitud.
> **Then** el sistema detiene verificaciones periódicas, desactiva la generación de alertas y actualiza el estado a “Monitoreo finalizado”.

**Scenario 5 — Falla técnica en el punto de detección**
> **Given** una sesión activa.
> **When** ocurre un error técnico o una interrupción de comunicación con el punto de detección.
> **Then** el sistema registra el fallo técnico, actualiza el estado a “Error de lectura” y no incrementa el contador de ausencias ni envía una alerta falsa.

**Scenario 6 — Duplicación de sesión o finalización sin sesión activa**
> **Given** una bicicleta que ya tiene una sesión activa o un usuario sin sesión vigente.
> **When** se intenta crear una segunda sesión simultánea para la misma bicicleta o cerrar una sesión inexistente.
> **Then** el sistema rechaza la operación o informa que no hay sesión activa, sin alterar la integridad de las sesiones vigentes.

**Scenario 7 — Servicio de notificaciones no disponible**
> **Given** una alerta válida generada tras tres fallos consecutivos y un canal de notificaciones no disponible.
> **When** el sistema intenta enviar la notificación.
> **Then** el sistema registra el error de entrega sin declarar que el usuario fue notificado.

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Supervisar presencia de bicicleta y alertar ante posible ausencia no autorizada |
| **Actor** | Estudiante biciusuario; servicio de monitoreo; punto de detección del biciparqueadero |
| **Goal** | Supervisar la presencia de la bicicleta, alertar en menos de 10 segundos ante tres fallos consecutivos y cerrar la sesión sin falsas alarmas |
| **Trigger** | El estudiante asegura la bicicleta en la zona de parqueo e inicia el registro de monitoreo |
| **Precondition** | El estudiante está autenticado, la bicicleta es detectable y no tiene otra sesión activa |

**Main Flow**
1. El estudiante asegura la bicicleta y solicita iniciar el monitoreo.
2. El sistema valida la detección inicial y la ausencia de sesiones duplicadas.
3. El sistema crea la sesión en estado “En monitoreo” y genera un identificador temporal único.
4. El sistema ejecuta verificaciones periódicas de presencia.
5. Si la bicicleta no es detectada, se incrementa el contador de fallos consecutivos.
6. Cuando se alcanzan tres fallos consecutivos, el sistema cambia el estado a “Posible ausencia detectada” y envía una alerta al estudiante.
7. El estudiante solicita finalizar el monitoreo antes de retirar la bicicleta.
8. El sistema valida la solicitud, detiene verificaciones y confirma el cierre.

**Alternative Flow**
> A1 — Si la bicicleta es detectada antes del tercer fallo, el contador de ausencias se reinicia a cero y la sesión continúa sin generar alerta.
>
> A2 — Si el estudiante intenta cerrar sin sesión activa, el sistema informa que no existe una sesión vigente.
>
> A3 — Si al iniciar el registro la bicicleta no es detectada o ya existe otra sesión activa para esa bicicleta, el sistema rechaza la operación y informa la causa.

**Exception**
> E1 — Si el punto de lectura presenta una falla técnica, el sistema registra “Error de lectura” y no incrementa el contador de ausencias.
>
> E2 — Si el servicio de notificaciones falla, el sistema guarda el evento de error sin indicar que la alerta fue entregada.

**Postcondition**
> La bicicleta permanece vinculada a una sesión única durante toda su estancia, y una vez finalizada voluntariamente la sesión, no se emiten nuevas alertas para esa sesión.

**Flow Diagram**
```mermaid
flowchart TD
    A([Trigger: estudiante asegura la bicicleta e inicia el monitoreo]) --> B["1. Verificar detección inicial y ausencia de sesión duplicada"]
    B --> C{"¿Bicicleta detectada y sin sesión activa?"}
    C -- "No" --> S["ALTERNATIVA A3: rechazar inicio e informar al estudiante"]
    S --> T([Fin: sin sesión creada])
    C -- "Sí" --> D["2. Crear sesión 'En monitoreo' y generar identificador temporal"]
    D --> E["3. Confirmar inicio al estudiante"]
    E --> F["4. Ejecutar verificación periódica de presencia"]
    F --> G{"¿Sesión sigue activa?"}
    G -- "No" --> Z([Postcondición: monitoreo finalizado])
    G -- "Sí" --> H{"¿Punto de detección operativo?"}
    H -- "No" --> X["EXCEPCIÓN E1: registrar 'Error de lectura' sin contar fallo"]
    X --> F
    H -- "Sí" --> I{"¿Bicicleta detectada?"}
    I -- "Sí" --> J["ALTERNATIVA A1: reiniciar contador a 0"]
    J --> F
    I -- "No" --> K["5. Incrementar contador de fallos consecutivos"]
    K --> L{"¿Se alcanzaron 3 fallos?"}
    L -- "No" --> F
    L -- "Sí" --> M["6. Cambiar a 'Posible ausencia detectada' y crear alerta"]
    M --> N{"¿Canal de notificación disponible?"}
    N -- "Sí" --> O["7. Enviar alerta al estudiante (<= 10 s)"]
    O --> F
    N -- "No" --> Y["EXCEPCIÓN E2: registrar fallo de entrega sin declarar envío"]
    Y --> F
    F --> P["8. Estudiante solicita finalizar monitoreo"]
    P --> Q{"¿Existe sesión activa válida?"}
    Q -- "Sí" --> R["9. Detener verificaciones, desactivar alertas y confirmar cierre"]
    R --> Z
    Q -- "No" --> U["ALTERNATIVA A2: informar que no existe sesión activa"]
    U --> Z

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,D,E,F,K,M,O,P,R mainflow;
    class S,J,U alt;
    class X,Y exception;
```
---


## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia en la Matriz de Requerimientos de Usuario (fila REQ-USR-003) y en la Historia de Usuario `HU-002` del proyecto: el estudiante necesita saber si su bicicleta sigue presente en el biciparqueadero y recibir una alerta inmediata si deja de detectarse sin autorización. El requisito también recoge la obligación de cerrar el monitoreo voluntariamente al retirarse (`REQ-USR-004`), integrando el inicio y cierre de custodia bajo un único flujo funcional dado el diferimiento de `REQ-USR-001` (`ADR-0009`).

**Forward — what will this affect?**
> Esta necesidad impactará el diseño de la máquina de estados de la sesión de monitoreo, el servicio de verificaciones periódicas, el contador de fallos y el módulo de notificaciones. También influirá en la implementación de la capa de sesión, el manejo de errores de lectura y las pruebas de aceptación automatizadas.

**Impact Analysis — if this requirement changes, what else might need to change?**
- [x] Business Rules
- [x] Constraints
- [x] Dependencies
- [x] Risks
- [x] Acceptance Criteria
- [x] Estimate
- [x] Priority
- [x] Future Design
- [x] Future Tests

> Si cambia el umbral de tres fallos consecutivos, la política de cierre o el mecanismo de notificación, también cambiarán las reglas de negocio, los criterios de aceptación y el diseño del sistema. Lo mismo ocurre si se redefine la manera de detectar la presencia física en el biciparqueadero.

---

## 6. Validation — Quality Gate

- [ ] **Valid?** La necesidad está respaldada por la evidencia del proyecto, pero aún requiere validación formal con interesados o una Discovery Sheet para cerrar la evidencia de campo.
- [ ] **Clear / Unambiguous?** El flujo principal y las excepciones son claros, pero aún quedan pendientes decisiones sobre autenticación, canal de notificación y política de reintentos.
- [x] **Atomic?** Este requisito concentra un único ciclo funcional de sesión de monitoreo: inicio, verificación, alerta y cierre voluntario.
- [x] **Necessary?** Sin este requisito, el estudiante no tendría una supervisión real del estado de su bicicleta ni una respuesta oportuna ante una ausencia no autorizada.
- [ ] **Feasible?** Es viable conceptualmente, pero requiere validación de la cobertura real de detección y del rendimiento del punto de lectura en condiciones reales.
- [x] **Verifiable?** Los escenarios permiten comprobar observables concretos, como la alerta tras 3 fallos, el reinicio a 0 con detección correcta y el bloqueo de alertas tras cierre voluntario.
- [x] **Consistent?** No entra en conflicto con el resto del catálogo de requisitos y resuelve la ausencia de un flujo de inicio/cierre si REQ-USR-001 no se implementa.
- [ ] **Complete enough?** Aún faltan por cerrar varias preguntas abiertas antes de declarar esta versión como completamente validada.
- [x] **Traceable?** Cada parte del documento se puede rastrear hasta la evidencia del cliente simulado y la historia de usuario del proyecto.

> Si alguna casilla queda sin marcar, significa que el requisito no está completamente validado y debe volver a revisión de elicitación o especificación antes de cerrar la versión final.
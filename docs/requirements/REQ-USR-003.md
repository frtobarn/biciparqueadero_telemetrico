HEAD
# REQ-USR-003 — Supervisión de presencia de la bicicleta y alerta por posible ausencia no autorizada

| | |
|---|---|
| **Status** | Open Question |
| **Team / Author(s)** | Team 6 - @D1010A1011, @frtobarn, @mattsar, @Riam14, @sebas2404 |
| **Date** | 2026-11-03 |
| **Linked User Story / AC** | UH-2 / REQ-USR-003 / Escenarios 1 a 7 |

---

## 1. Overview

**Requirement Statement**
> El sistema deberá permitir que un estudiante biciusuario de la Universidad Nacional de Colombia registre el ingreso de su bicicleta en la zona de parqueo, supervise su presencia de forma periódica y reciba una alerta oportuna si la bicicleta deja de detectarse durante tres comprobaciones consecutivas sin autorización de salida. Además, el estudiante deberá poder finalizar voluntariamente el monitoreo antes de retirar la bicicleta.

**Type:** Functional
*(Clasificado con el Filtro de Tecnología Perfecta del curso: aun con una computadora perfecta, velocidad infinita, memoria ilimitada y cero fallos, el estudiante seguiría necesitando iniciar la custodia de su bicicleta, saber si sigue presente, recibir una alerta oportuna ante una posible ausencia no autorizada y cerrar el monitoreo al retirarse. Por eso sigue siendo funcional.)*

**Source / Evidence**
> Solicitud del cliente simulado (REQ-01 / UH-2) y documento base de historias de usuario (3-user-stories-ia-assist.docx). La evidencia describe el flujo de registro de la bicicleta, la generación de un identificador único y temporal de sesión, las verificaciones periódicas de presencia, la alerta tras tres intentos consecutivos fallidos y la solicitud de salida para desactivar alertas.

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

> Como estudiante biciusuario de la Universidad Nacional de Colombia,
> quiero registrar mi bicicleta al estacionarla para que se supervisen su presencia y recibir una alerta oportuna si deja de detectarse sin haber finalizado la sesión,
> para monitorear su estado con tranquilidad, reaccionar de inmediato ante un retiro no autorizado y evitar falsas alarmas al retirarme voluntariamente.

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
> Evidencia en la solicitud del cliente simulado (REQ-01 / UH-2) y en la historia de usuario del proyecto: el estudiante necesita saber si su bicicleta sigue presente en el biciparqueadero y recibir una alerta inmediata si deja de detectarse sin autorización. El requisito también recoge la obligación de cerrar el monitoreo voluntariamente al retirarse, integrando el inicio y cierre de custodia bajo un único flujo funcional.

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
# [REQ-01] — [Monitorear presencia de bicicleta y alertar ante posible ausencia]

| | |
|---|---|
| **Status** | Draft |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez|
| **Date** | 12/11/2026 |
| **Linked User Story / AC** | UH-2 |

## 1. Overview

### Requirement Statement
Cuando una bicicleta tenga una estancia activa y el sistema detecte tres fallos consecutivos de lectura/observación, debe notificar al usuario en su teléfono dentro de los 10 segundos siguientes, siempre que el servicio de notificaciones esté disponible; si la bicicleta vuelve a detectarse antes de cumplirse el umbral, el sistema debe conservar el estado normal y evitar alertas falsas o duplicadas.

### Type
**Functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz establece estancia activa, tres fallos consecutivos, alerta ≤10 s y cancelación del escenario si el tag reaparece antes del umbral.

### Need
Conocer oportunamente una posible retirada no autorizada sin recibir falsas alarmas.

### Value / Rationale
Mejora la capacidad de reacción y la confianza en el monitoreo.

## 2. Context

### Business Rule(s)
Debe existir una estancia activa asociada a la bicicleta. | La detección debe distinguir la ausencia de una lectura de una retirada confirmada.

### Constraint(s)
La entrega de la notificación depende de la disponibilidad del servicio y conectividad.

### Assumption(s)
El criterio de tres fallos se interpreta como umbral de detección, no como prueba concluyente de robo.

### Dependenc(ies)
RNF-PRD-002; RNF-PRD-003; RNF-ORG-001

### Risk(s)
| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| El tag deja de leerse por interferencia, obstrucción o cobertura insuficiente aunque la bicicleta no se haya movido. | Medium | High (falsa alerta) | Probar la cobertura en el parqueadero y redactar la alerta como “posible ausencia” o “tag no detectado”, no como robo confirmado. |
| Una falla de comunicación con el lector se interpreta como ausencia del tag. | Medium | High | Separar el estado de salud del lector de los resultados de lectura; registrar errores técnicos y no contarlos automáticamente como lecturas fallidas del tag. |
| El servicio de notificaciones o la conexión de red no está disponible. | Medium | Medium–High | Registrar la alerta pendiente y definir reintentos o un estado de entrega fallida; el comportamiento exacto queda por decidir. |
| Un usuario finaliza la sesión después de que una alerta se haya generado o puesto en cola. | Medium | Medium | Definir cómo se cancelan o procesan alertas pendientes tras la finalización confirmada. |
| La llave temporal se trata como una credencial sin controles adecuados. | Low–Medium | High | Aclarar su propósito; si autoriza operaciones, hacerla impredecible, limitar su vigencia y protegerla. |
 

### Open Questions
> 1. ¿Qué mecanismo de autenticación y qué canal de notificación se utilizarán?
> 2. ¿Qué modelos de Raspberry Pi, lector RFID y tag se seleccionarán, y cuál es su alcance real?
> 3. ¿Cuál será el intervalo definitivo entre lecturas? Los 30 segundos mencionados en la propuesta anterior son solo un valor inicial.
> 4. ¿Tres intentos consecutivos es el umbral definitivo? ¿Se reinicia el contador con una lectura válida? ¿Se envía una sola alerta por incidencia o se repite?
> 5. ¿Qué significa exactamente la “llave única y temporal”: un identificador de sesión o una credencial que permite ejecutar acciones?
> 6. ¿Cómo se autentica y confirma la solicitud de finalización de monitoreo?
> 7. ¿Qué debe ocurrir con alertas ya generadas o en cola cuando se finaliza la sesión?
> 8. ¿Cómo se recuperan las sesiones si la Raspberry Pi o el servicio se reinician?
> 9. ¿Qué evidencia de descubrimiento (entrevista, observación o Discovery Sheet) debe citarse formalmente en la entrega?

---
## 3. Priority & Estimation

**Priority model used:** MoSCoW

**Priority assigned:**
> **Must have (propuesta inicial, pendiente de validación).** La detección de ausencia y la notificación son el valor central de la historia de usuario, por lo que eliminar esa capacidad impediría satisfacer la necesidad principal. Se podría considerar una prioridad menor para funciones complementarias, pero la prioridad final debe acordarse con el equipo y los interesados; aún no existe evidencia de priorización formal.

**Estimate (confidence):** Low
> La solución de alto nivel está descrita, pero todavía no se conocen los modelos concretos del lector y los tags, el canal de notificación, el mecanismo de autenticación ni la arquitectura de persistencia. Estos elementos afectan el esfuerzo y la viabilidad; no hay una estimación técnica del equipo.

---
## 4. Representations

### User Story
> **Como** estudiante  
> **Quiero** conocer oportunamente una posible retirada no autorizada sin recibir falsas alarmas.  
> **Para** mejora la capacidad de reacción y la confianza en el monitoreo.

### Acceptance Criteria


**Scenario 1 — Registro e inicio del monitoreo**
> **Given** un estudiante identificado, un tag RFID legible y un lector operativo  
> **When** el sistema registra la bicicleta  
> **Then** crea una sesión de monitoreo asociada al usuario y al tag, y confirma que el monitoreo está activo.

**Scenario 2 — Tag detectado**
> **Given** una sesión de monitoreo activa  
> **When** una verificación periódica detecta el tag RFID  
> **Then** el sistema registra la detección y restablece el contador de fallos consecutivos.

**Scenario 3 — Tres intentos fallidos**
> **Given** una sesión activa y un lector cuyo funcionamiento se ha confirmado  
> **When** el tag no se detecta en tres intentos consecutivos  
> **Then** el sistema registra una alerta y notifica al usuario que la bicicleta podría haberse movido o que no está siendo detectada.

**Scenario 4 — El tag reaparece antes del umbral**
> **Given** una sesión activa con uno o dos intentos consecutivos fallidos  
> **When** una nueva lectura detecta el tag antes de alcanzar tres fallos  
> **Then** el sistema reinicia el contador y no genera una alerta por esa secuencia.

**Scenario 5 — Finalización voluntaria**
> **Given** un usuario con una sesión de monitoreo activa  
> **When** solicita finalizarla y el sistema confirma la operación  
> **Then** el sistema detiene las verificaciones y no genera nuevas alertas de ausencia para esa sesión.

**Scenario 6 — Error del lector**
> **Given** una sesión activa  
> **When** el sistema detecta una falla de comunicación con el lector RFID  
> **Then** registra o comunica un error técnico y no lo interpreta automáticamente como prueba de ausencia de la bicicleta.

**Scenario 7 — Solicitud de finalización sin sesión activa**
> **Given** un usuario que no tiene una sesión activa  
> **When** solicita finalizar el monitoreo  
> **Then** el sistema informa que no existe una sesión activa para finalizar y no altera otras sesiones.

**Scenario 8 — Servicio de notificaciones no disponible**
> **Given** una alerta válida y un servicio de notificaciones que no responde  
> **When** el sistema intenta enviar la notificación  
> **Then** no declara que la notificación fue entregada; registra el resultado o el fallo según las capacidades del servicio. La política de reintentos queda pendiente de decisión.

### Use Case

| Field | |
|---|---|
| **Use Case name** | Alertar ante retiro no autorizado o ausencia anómala|
| **Actor** | Estudiante |
| **Goal** | Conocer oportunamente una posible retirada no autorizada sin recibir falsas alarmas|
| **Trigger** | El estudiante registra su bicicleta al asegurarla en el parqueadero. |
| **Precondition** | El estudiante puede identificarse, el tag es compatible y el lector está operativo. Los mecanismos concretos de autenticación y registro están pendientes de definición. |

**Main Flow**
1. El estudiante inicia el registro de su bicicleta.
2. El lector RFID detecta el tag y el sistema obtiene su identificador.
3. El sistema asocia el tag con el estudiante y crea una sesión de monitoreo.
4. El sistema genera un identificador único y temporal para la sesión, de acuerdo con la política que se defina.
5. El sistema confirma al estudiante que el monitoreo está activo.
6. Mientras la sesión permanezca activa, el sistema verifica periódicamente si el tag es detectado.
7. Si el tag se detecta, el sistema registra la lectura y reinicia el contador de fallos consecutivos.
8. Si el tag no se detecta, el sistema incrementa el contador de intentos consecutivos fallidos.
9. Al llegar a tres fallos consecutivos, con el lector operativo, el sistema crea una alerta y solicita el envío de una notificación al estudiante.
10. Cuando el estudiante desea salir, solicita finalizar el monitoreo.
11. El sistema valida la solicitud, finaliza la sesión, detiene las verificaciones y confirma el resultado.

**Alternative Flow**
> El tag vuelve a detectarse antes de alcanzar tres fallos consecutivos → el sistema reinicia el contador y continúa el monitoreo sin generar una alerta por esa secuencia.

> El estudiante solicita finalizar el monitoreo sin tener una sesión activa → el sistema informa que no hay una sesión activa para finalizar y deja intactas las demás sesiones.

**Exception**
> El lector pierde comunicación o informa una falla técnica → el sistema registra el error y no lo cuenta automáticamente como ausencia del tag. La forma de informar al estudiante y recuperar el monitoreo debe definirse.

> El servicio de notificaciones no está disponible → el sistema no declara la notificación como entregada; el registro de la alerta y la política de reintentos deben definirse.

**Postcondition**
> La bicicleta queda asociada a una sesión identificable mientras se monitorea. Si se detectan tres fallos consecutivos con el lector operativo, se registra una alerta y se solicita notificar al estudiante. Si la sesión se finaliza correctamente, las verificaciones y nuevas alertas de ausencia para esa sesión se detienen.
### Flow Diagram

```mermaid
flowchart TD
    A([Inicio]):::mainflow --> B[Actor inicia la acción]:::mainflow
    B --> C{¿Se cumplen las condiciones?}:::mainflow
    C -->|Sí| D[Ejecutar comportamiento requerido]:::mainflow
    D --> E[Presentar o registrar resultado]:::mainflow
    C -->|Alternativa| F[Aplicar flujo alternativo]:::alt
    C -->|Fallo| G[Informar excepción y preservar consistencia]:::exception
    E --> H([Fin]):::mainflow
    F --> H
    G --> H

    classDef mainflow fill:#dceeff,stroke:#2874a6,color:#123;
    classDef alt fill:#fff2cc,stroke:#bf9000,color:#332;
    classDef exception fill:#f4cccc,stroke:#990000,color:#300;
```

## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia disponible: descripción de la historia de usuario aportada para el proyecto → necesidad N-01: “saber si la bicicleta continúa siendo detectada y recibir un aviso ante una posible ausencia” → REQ-01. La evidencia formal de entrevista o Discovery Sheet aún debe añadirse si existe. La historia y los RF/RNF se derivan de la misma descripción, no de validaciones independientes.

**Forward — what will this affect?**
> REQ-01 → diseño futuro del modelo de sesiones y estados, integración con el lector RFID, lógica de contador de fallos, gestor de alertas, canal de notificaciones, autenticación y almacenamiento → implementación de esos componentes → pruebas basadas en los escenarios 1 a 8 de la Sección 4.2. Los componentes definitivos dependen de la arquitectura aún no elegida.

**Impact Analysis — if this requirement changes, what else might need to change?**
- [ ] Business Rules
- [x] Constraints
- [x] Dependencies
- [x] Risks
- [x] Acceptance Criteria
- [x] Estimate
- [x] Priority
- [x] Future Design
- [x] Future Tests

> Un cambio en el tipo de lector, la cobertura RFID o la frecuencia de lectura afectaría las restricciones, dependencias, riesgos, criterios de aceptación, estimación, diseño y pruebas. Un cambio en el umbral de fallos afectaría además las reglas de negocio, el comportamiento de alertas y la prioridad si cambia el valor central para el estudiante.

---

## 6. Validation — Quality Gate

- [ ] **Valid?** La necesidad está presente en la historia aportada, pero debe respaldarse con evidencia formal de descubrimiento y validación con los interesados.
- [ ] **Clear / Unambiguous?** El flujo general está descrito; siguen abiertas decisiones sobre autenticación, canal de notificación, intervalo de lectura, llave temporal y alertas pendientes.
- [ ] **Atomic?** Este archivo consolida la historia completa, los RF y los RNF porque así lo requiere el entregable. Para gestión de backlog, cada RF/RNF puede separarse posteriormente en un archivo atómico.
- [ ] **Necessary?** Las funciones principales parecen necesarias para la historia, pero el equipo debe confirmar el alcance y las prioridades.
- [ ] **Feasible?** Pendiente de comprobar cobertura RFID, lectura de múltiples tags, hardware y servicios.
- [ ] **Verifiable?** Los escenarios definen resultados observables; los umbrales cuantitativos y el comportamiento de errores requieren validación.
- [ ] **Consistent?** Debe revisarse junto con el diseño elegido, en especial la distinción entre ausencia de tag y fallo del lector.
- [ ] **Complete enough?** Hay preguntas abiertas que deben resolverse antes de considerar el requisito completamente cerrado.
- [ ] **Traceable?** Se traza a la historia de usuario y a la descripción suministrada; falta incorporar referencias formales a una Discovery Sheet si existe.

> **Estado recomendado: Draft.** No se marcan los controles como completados porque todavía faltan evidencia formal, decisiones de diseño y validación con los interesados. Las cuestiones abiertas se conservan explícitamente en lugar de inventar respuestas.
>>>>>>


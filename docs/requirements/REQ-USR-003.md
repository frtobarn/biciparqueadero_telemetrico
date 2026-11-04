# REQ-USR-003 — Alertar ante retiro no autorizado o ausencia anómala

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

### Backward
- **Evidence:** La matriz establece estancia activa, tres fallos consecutivos, alerta ≤10 s y cancelación del escenario si el tag reaparece antes del umbral.
- **Need:** Conocer oportunamente una posible retirada no autorizada sin recibir falsas alarmas.
- **Requirement:** `REQ-USR-003`

### Forward
- **Design:** pendiente de decisiones de diseño aprobadas.
- **Implementation:** pendiente de planificación.
- **Tests:** derivar casos de prueba a partir de los criterios de aceptación validados.

### Related User Stories
HU-002

### Impact Analysis
- [ ] ¿Afecta otros requisitos o historias?
- [ ] ¿Afecta reglas de negocio o procesos operativos?
- [ ] ¿Afecta privacidad, seguridad o tratamiento de datos?
- [ ] ¿Afecta interfaces o integraciones externas?
- [ ] ¿Afecta datos persistidos o migraciones?
- [ ] ¿Requiere actualización de ADRs?
- [ ] ¿Requiere pruebas de regresión?

## 6. Validation

- [ ] **Valid:** expresa una necesidad/cualidad respaldada por la fuente.
- [ ] **Clear / Unambiguous:** términos y umbrales están definidos sin interpretaciones incompatibles.
- [ ] **Atomic:** describe una capacidad o restricción coherente.
- [ ] **Necessary:** aporta valor al objetivo del sistema.
- [ ] **Feasible:** es realizable dentro de las restricciones conocidas.
- [ ] **Verifiable:** puede comprobarse mediante inspección, análisis o prueba.
- [ ] **Consistent:** no contradice otros requisitos o decisiones aprobadas.
- [ ] **Complete enough:** tiene contexto y criterios suficientes para la siguiente fase.
- [ ] **Traceable:** conserva vínculo con evidencia, necesidad e historias relacionadas.

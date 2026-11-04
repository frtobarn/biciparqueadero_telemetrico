# [REQ-01] — [Monitorear presencia de bicicleta y alertar ante posible ausencia]

| | |
|---|---|
| **Status** | Draft |
| **Team / Author(s)** | Team 6 - @D1010A1011, @frtobarn, @mattsar, @Riam14, @sebas2404|
| **Date** | 12/10/2026 |
| **Linked User Story / AC** | UH-2 |

## 1. Overview

**Requirement Statement**
> El sistema debe permitir que un estudiante biciusuario de la Universidad Nacional de Colombia registre una bicicleta para monitorear su presencia en el parqueadero, reciba una notificación cuando el tag RFID deje de detectarse durante tres intentos consecutivos y pueda finalizar el monitoreo antes de retirar la bicicleta.

**Type:** Functional  
*(Perfect Technology Filter: incluso con un computador perfecto, el estudiante seguiría necesitando registrar la bicicleta, conocer su estado y detener el monitoreo al salir. Por tanto, el comportamiento principal es funcional.)*

**Source / Evidence**
> Historia de usuario y descripción del funcionamiento suministradas para este proyecto: uso previsto de Raspberry Pi y lector RFID, tag instalado en la bicicleta, asociación con una llave temporal, verificaciones periódicas, alerta tras tres intentos fallidos y solicitud de salida para detener las alertas. No se ha proporcionado una Discovery Sheet, entrevista formal ni acta de validación; la evidencia debe formalizarse con el equipo.

**Need**
> Saber si la bicicleta continúa siendo detectada en el parqueadero y recibir un aviso oportuno cuando deje de detectarse, sin recibir alertas de ausencia después de finalizar voluntariamente el monitoreo.

**Value / Rationale**
> Reducir la incertidumbre del estudiante sobre la presencia de su bicicleta y permitirle reaccionar ante una posible ausencia, evitando presentar una falta de lectura como prueba concluyente de robo o movimiento.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> BR-01 — Una bicicleta debe estar asociada a una sesión de monitoreo identificable y a un usuario.  
> BR-02 — La alerta por ausencia se genera después de tres intentos consecutivos de lectura fallidos, según la regla descrita para el proyecto.  
> BR-03 — Una vez confirmada la finalización de una sesión, el sistema no debe continuar generando alertas de ausencia para esa sesión.  
> Estas reglas proceden de la descripción aportada para el proyecto; todavía no se ha indicado una política institucional formal que las respalde.

**Constraint(s)**
> La solución prevista utiliza una Raspberry Pi, un lector RFID y tags instalados en las bicicletas. La cobertura real, compatibilidad y capacidad para detectar múltiples tags dependen de los modelos seleccionados y deben comprobarse mediante pruebas. El sistema solo puede observar lecturas RFID: una ausencia de lectura no demuestra por sí misma que la bicicleta se haya movido o haya sido robada.

**Assumption(s)**
> - Se asume que cada bicicleta participante tendrá un tag RFID que el lector pueda identificar en las condiciones del parqueadero.
> - Se asume que el sistema podrá asociar la sesión con el estudiante y tendrá algún canal para enviarle notificaciones.
> - Se toma como regla inicial que tres lecturas consecutivas sin detectar el tag disparan una alerta. La definición del intervalo y las condiciones de lectura aún requieren validación.
> - Se asume que el usuario solicitará finalizar el monitoreo antes de retirar la bicicleta; el mecanismo de autenticación y confirmación no está definido.

**Dependenc(ies)**
> - Raspberry Pi, lector RFID, tags compatibles y su software controlador.
> - Mecanismo de identificación/autenticación del estudiante.
> - Servicio o canal de notificaciones.
> - Almacenamiento del usuario, tag, llave/identificador temporal y estado de sesión.
> - Mecanismo que programe las verificaciones periódicas y permita detectar errores del lector.

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| El tag deja de leerse por interferencia, obstrucción o cobertura insuficiente aunque la bicicleta no se haya movido. | Medium | High (falsa alerta) | Probar la cobertura en el parqueadero y redactar la alerta como “posible ausencia” o “tag no detectado”, no como robo confirmado. |
| Una falla de comunicación con el lector se interpreta como ausencia del tag. | Medium | High | Separar el estado de salud del lector de los resultados de lectura; registrar errores técnicos y no contarlos automáticamente como lecturas fallidas del tag. |
| El servicio de notificaciones o la conexión de red no está disponible. | Medium | Medium–High | Registrar la alerta pendiente y definir reintentos o un estado de entrega fallida; el comportamiento exacto queda por decidir. |
| Un usuario finaliza la sesión después de que una alerta se haya generado o puesto en cola. | Medium | Medium | Definir cómo se cancelan o procesan alertas pendientes tras la finalización confirmada. |
| La llave temporal se trata como una credencial sin controles adecuados. | Low–Medium | High | Aclarar su propósito; si autoriza operaciones, hacerla impredecible, limitar su vigencia y protegerla. |

**Open Questions**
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

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> Como **estudiante biciusuario de la Universidad Nacional de Colombia**,
> quiero **recibir información sobre si mi bicicleta continúa siendo detectada en el parqueadero y una alerta si deja de detectarse**,
> para **conocer su estado, reaccionar oportunamente ante una posible ausencia y evitar alertas cuando haya finalizado el monitoreo**.

*La historia expresa el resultado que necesita el estudiante. RFID y Raspberry Pi son parte de la solución técnica prevista, no la necesidad del usuario.*

### 4.2 Acceptance Criteria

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

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Registrar y monitorear bicicleta |
| **Actor** | Estudiante biciusuario; servicio de monitoreo y lector RFID como componentes participantes |
| **Goal** | Conocer si el tag de la bicicleta continúa siendo detectado y recibir una alerta ante una posible ausencia. |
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

**Flow Diagram**

```mermaid
flowchart TD
    A([Estudiante registra la bicicleta]) --> B["1. Leer tag RFID"]
    B --> C{"¿Tag leído y lector operativo?"}
    C -- "Sí" --> D["2. Asociar usuario y tag; crear sesión"]
    D --> E["3. Generar identificador temporal y confirmar monitoreo"]
    E --> F["4. Verificar periódicamente el tag"]
    F --> G{"¿Sesión activa?"}
    G -- "No" --> Z(["Monitoreo finalizado"])
    G -- "Sí" --> H{"¿Lector operativo?"}
    H -- "No" --> X["EXCEPCIÓN: registrar error técnico"]
    X --> F
    H -- "Sí" --> I{"¿Tag detectado?"}
    I -- "Sí" --> J["Reiniciar contador de fallos"]
    J --> F
    I -- "No" --> K["Incrementar contador de fallos consecutivos"]
    K --> L{"¿Se alcanzaron 3 fallos?"}
    L -- "No" --> F
    L -- "Sí" --> M["Registrar alerta de posible ausencia"]
    M --> N["Solicitar notificación al estudiante"]
    N --> F
    F --> O["Estudiante solicita finalizar monitoreo"]
    O --> P{"¿Solicitud válida y sesión activa?"}
    P -- "Sí" --> Q["Detener verificaciones y nuevas alertas"]
    Q --> Z
    P -- "No" --> R["ALTERNATIVA: informar que no hay sesión activa o que no se pudo finalizar"]
    R --> F
    C -- "No" --> S["ALTERNATIVA: no iniciar sesión; informar que no se pudo leer el tag"]
    S --> T(["Registro no iniciado"])

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,D,E,F,J,K,M,N,O,Q mainflow;
    class S,R alt;
    class X exception;
```

### 4.4 Functional Requirements

| ID | Requirement |
|---|---|
| **RF-01** | El sistema debe permitir identificar al estudiante antes de asociar una bicicleta a su sesión de parqueadero. |
| **RF-02** | El sistema debe permitir la lectura del tag RFID mediante el lector conectado a la Raspberry Pi cuando se encuentre dentro de la zona de lectura efectiva. |
| **RF-03** | El sistema debe asociar el tag RFID leído con el usuario identificado y crear una sesión de monitoreo. |
| **RF-04** | El sistema debe generar un identificador único y temporal para la sesión de monitoreo. |
| **RF-05** | El sistema debe confirmar al usuario que el monitoreo se ha iniciado correctamente e incluir el identificador temporal si corresponde. |
| **RF-06** | El sistema debe verificar periódicamente la presencia del tag RFID mientras la sesión esté activa. |
| **RF-07** | El sistema debe contabilizar los intentos consecutivos de lectura fallidos durante una sesión activa. |
| **RF-08** | El sistema debe generar una alerta después de tres intentos consecutivos fallidos, siempre que la sesión esté activa y el lector esté operativo. |
| **RF-09** | El sistema debe notificar al usuario cuando se genere una alerta, indicando que la bicicleta podría haberse movido o que no está siendo detectada. |
| **RF-10** | El sistema debe restablecer el contador de fallos cuando el tag vuelva a detectarse durante una sesión activa. |
| **RF-11** | El sistema debe permitir al usuario solicitar la finalización de su sesión de monitoreo antes de retirar la bicicleta. |
| **RF-12** | El sistema debe detener las verificaciones y las nuevas alertas de ausencia para una sesión cuya finalización haya sido confirmada. |
| **RF-13** | El sistema debe confirmar al usuario que su sesión de monitoreo ha finalizado correctamente. |
| **RF-14** | El sistema debe impedir que un mismo tag RFID esté asociado simultáneamente a más de una sesión de monitoreo activa. |
| **RF-15** | El sistema debe detectar y registrar los errores de comunicación con el lector RFID, evitando interpretarlos automáticamente como ausencia de la bicicleta. |

### 4.5 Non-functional Requirements

Los valores cuantitativos que aparecen a continuación son propuestas iniciales, no compromisos validados.

| ID | Category | Requirement |
|---|---|---|
| **RNF-01** | Rendimiento/configurabilidad | El intervalo entre verificaciones debe ser configurable. Se propone inicialmente 30 segundos, pendiente de validación en el parqueadero real. |
| **RNF-02** | Rendimiento | El sistema debe procesar una lectura RFID recibida en un máximo propuesto de 2 segundos, excluyendo retrasos de comunicación externos. |
| **RNF-03** | Notificaciones | El sistema debe iniciar el envío de una alerta dentro de los 10 segundos posteriores a confirmar tres fallos consecutivos, siempre que el servicio de notificaciones esté disponible. Debe validarse si la métrica mide inicio de envío o recepción. |
| **RNF-04** | Seguridad | El identificador temporal de sesión debe ser único y, si permite autorizar operaciones, impredecible y de vigencia controlada. |
| **RNF-05** | Privacidad/seguridad | El sistema debe proteger los datos personales, las credenciales y los identificadores de sesión mediante controles de acceso y almacenamiento apropiados. |
| **RNF-06** | Seguridad de comunicaciones | El sistema debe cifrar la información sensible transmitida entre componentes a través de redes no confiables. |
| **RNF-07** | Confiabilidad | El sistema debe evitar múltiples alertas por la misma incidencia mientras permanezca activa, salvo que se defina una política explícita de repetición. |
| **RNF-08** | Disponibilidad | Se propone una disponibilidad del 99 % durante el horario de funcionamiento del parqueadero, excluyendo mantenimiento programado; la meta y el periodo de medición requieren aprobación. |
| **RNF-09** | Tolerancia a fallos | El sistema debe distinguir errores de comunicación del lector de lecturas sin detección de tag y registrar los fallos técnicos que pueda observar. |
| **RNF-10** | Usabilidad | Los estados deben mostrarse con etiquetas comprensibles, como «En monitoreo», «Posible ausencia detectada», «Error de lectura» y «Monitoreo finalizado». |
| **RNF-11** | Compatibilidad | La solución debe ser compatible con los modelos seleccionados de Raspberry Pi, lector RFID y tags. |
| **RNF-12** | Mantenibilidad | El intervalo de lectura y el umbral de fallos deben poder configurarse sin modificar la lógica central del sistema. |
| **RNF-13** | Escalabilidad | La arquitectura debe permitir incorporar lectores y usuarios adicionales sin reescribir por completo el sistema; la escala objetivo está pendiente de definición. |
| **RNF-14** | Integridad | El sistema debe mantener consistente la asociación entre usuario, tag y sesión ante solicitudes simultáneas, errores de comunicación o reinicios. |

---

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
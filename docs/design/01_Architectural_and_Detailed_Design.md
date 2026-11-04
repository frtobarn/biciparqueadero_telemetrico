# BikeGuardian — Architectural & Detailed Design v1.0

| | |
|---|---|
| **Team** | G4IS |
| **Members** | Fabian Ricardo Tobar Numesqui (@frtobarn); Johan Mateo Velasquez Sarmiento (@mattsar); Juan David Miguez Alba (@D1010A1011); Juan Sebastian Bernal Jimenez (@sebas2404); Rosario Isabel Agudelo Murillo (@Riam14)  |
| **Status** | Borrador para revisión del equipo |
| **Date** | 2026-10-19 |
| **Inputs** | REQ-01; hipótesis arquitectónica v0.1; diseño detallado v0.1; ADR-0001 a ADR-0008; aclaraciones de alcance del equipo. |

## 1. System Overview & Design Drivers

**Propósito del sistema**
> BikeGuardian permite consultar la disponibilidad de parqueaderos para bicicletas y monitorear una bicicleta mediante RFID. Los nodos procesan localmente las imágenes y envían telemetría al backend, que administra sesiones y alertas; las interfaces de estudiantes y personal cubren sus respectivos flujos.

**Requisitos que determinan la estructura**

| Requirement / Use Case ID | Why it shapes the structure | Quality attribute, constraint or business rule involved |
|---|---|---|
| RF-02, RF-06, RF-15 | Las lecturas se originan en el parqueadero y deben llegar al backend diferenciando una no detección de un fallo del lector. | Integración de hardware y aislamiento de fallos; un fallo no cuenta como ausencia. |
| RF-03, RF-04, RF-14 | La sesión vincula estudiante, bicicleta y etiqueta, requiere un identificador único y evita sesiones activas duplicadas por etiqueta. | Integridad, privacidad y concurrencia. El manejo del hash y del identificador sigue pendiente. |
| RF-07, RF-08, RF-10 | El conteo debe ser consecutivo, generar una alerta al llegar a tres ausencias sanas y reiniciarse cuando se detecta la etiqueta. | Regla de negocio BR-02 y corrección del estado. |
| RF-09, RF-11, RF-12, RF-13 | Las alertas deben registrarse y el cierre de una sesión debe impedir nuevas alertas y confirmarse al usuario. | Confiabilidad y consistencia del estado. Push es opcional y está pendiente. |
| RNF-05, RNF-06; ADR-0001, ADR-0003 | Los datos personales requieren protección, las imágenes no salen del nodo y la telemetría se transporta por MQTT. | Privacidad, seguridad de comunicaciones e idempotencia ante duplicados QoS 1. |

## 2. Architectural Design

### 2.1 System Context & Boundary

El sistema incluye las interfaces web, el software del nodo de borde y el backend. El lector, la cámara y los servicios de infraestructura son externos. Las funciones de mapas y administración se incluyen a nivel arquitectónico; sus requisitos detallados todavía deben acordarse.

| Outside the system | Type (actor / external system / hardware) | How the system interacts with it |
|---|---|---|
| Estudiante biciusuario | Actor | Consulta disponibilidad y solicita iniciar o detener el monitoreo. |
| Personal / administrador | Actor | Gestiona parqueaderos, nodos y usuarios; puede solicitar calibración de software. Los permisos y el protocolo de calibración están pendientes. |
| Raspberry Pi, lector RFID y cámara | Hardware | El nodo obtiene lecturas RFID y procesa localmente imágenes para derivar ocupación. |
| Broker MQTT | Sistema externo | Transporta observaciones del nodo al backend. Se propone QoS 1; configuración y durabilidad pendientes. |
| MongoDB | Sistema externo | Almacena sesiones y datos de aplicación mediante adaptadores del backend. |
| Proveedor cartográfico | Sistema externo | Proporciona recursos de mapa; proveedor e integración están pendientes. |

### 2.2 Components, Responsibilities & Capabilities

El límite `SYS` representa software controlado por el equipo. La administración de usuarios y parqueaderos se mantiene a nivel arquitectónico porque aún no tiene criterios completos de aceptación.

```mermaid
flowchart LR
    Student([Estudiante])
    Staff([Personal / administrador])
    RFID["Lector RFID"]
    Camera["Cámara"]
    Broker[("Broker MQTT")]
    Mongo[("MongoDB")]
    MapProvider["Proveedor de mapas<br/>pendiente"]

    subgraph SYS["BikeGuardian"]
        StudentUI["Interfaz de estudiantes"]
        AdminUI["Panel administrativo"]
        Edge["Adquisición de borde<br/>RFID y visión local"]
        API["API HTTP"]
        Admin["Gestión de usuarios,<br/>parqueaderos y nodos"]
        Ingest["Ingesta MQTT<br/>validación e idempotencia"]
        Monitor["Sesiones y alertas"]
        MapQuery["Disponibilidad y mapas"]
        Repos["Adaptadores de persistencia"]
    end

    Student -->|"consultar / monitorear"| StudentUI
    Staff -->|"administrar"| AdminUI
    StudentUI -->|"solicitudes HTTP"| API
    AdminUI -->|"solicitudes HTTP"| API
    API -->|"operaciones administrativas"| Admin
    API -->|"operaciones de sesión"| Monitor
    API -->|"consultas de disponibilidad"| MapQuery
    RFID -->|"lecturas y estado"| Edge
    Camera -->|"cuadros para análisis local"| Edge
    Edge -->|"observaciones versionadas"| Broker
    Broker -->|"entrega de telemetría"| Ingest
    Ingest -->|"eventos validados"| Monitor
    Ingest -->|"estado de nodos"| Repos
    Monitor -->|"guardar sesiones y alertas"| Repos
    Admin -->|"guardar configuración"| Repos
    MapQuery -->|"consultar datos"| Repos
    Repos -->|"leer / guardar"| Mongo
    MapQuery -->|"recursos cartográficos"| MapProvider
```

![Diagrama de componentes y conectores](diagrams/componentes%26conectores.jpg)

| Component | Main responsibility | Requirements / use cases supported | Provided capabilities | Required capabilities | Main dependencies |
|---|---|---|---|---|---|
| Interfaz de estudiantes | Mostrar disponibilidad y estado del monitoreo; enviar acciones del estudiante. | RF-01, RF-05, RF-09, RF-11, RF-13 | Consultas y acciones de estudiante | API HTTP | Navegador; autenticación pendiente |
| Panel administrativo | Ofrecer funciones de gestión al personal. | Aclaración de alcance del equipo; requisitos formales pendientes | Interfaz administrativa | API y autorización | Roles y despliegue pendientes |
| Adquisición de borde | Leer RFID y procesar imágenes localmente; publicar telemetría. | RF-02, RF-06, RF-15; ADR-0001, ADR-0006 | Observaciones del nodo | Lector, cámara y broker MQTT | Raspberry Pi y software de lectura; intervalo por validar |
| API HTTP | Validar solicitudes y dirigirlas a las capacidades del backend. | RF-01, RF-03–RF-05, RF-11, RF-13 | Operaciones para ambas interfaces | Gestión, monitoreo, disponibilidad | Contrato de autenticación pendiente |
| Gestión administrativa | Mantener usuarios, parqueaderos y asociación parqueadero-nodo 1:1. | Aclaración de alcance del equipo | Configuración administrativa | API, autorización y persistencia | Criterios de aceptación y calibración pendientes |
| Ingesta MQTT | Validar observaciones y descartar mensajes repetidos. | RF-02, RF-06, RF-15; ADR-0003 | Eventos validados para el backend | Broker MQTT y reglas de monitoreo | Contrato de telemetría e idempotencia |
| Sesiones y alertas | Aplicar reglas de sesión, ausencias consecutivas, cierre y alertas internas. | RF-03–RF-14; RNF-07 | Inicio, procesamiento y cierre de sesiones | Ingesta, persistencia y notificaciones | Reglas RFID de REQ-01 |
| Disponibilidad y mapas | Consultar disponibilidad y entregar datos para el mapa. | ADR-0002; requisitos funcionales pendientes | Datos de disponibilidad/mapa | Persistencia y proveedor cartográfico | Proveedor y reglas de recomendación pendientes |
| Adaptadores de persistencia | Aislar el acceso a los datos almacenados. | RF-03, RF-04, RF-07, RF-14; ADR-0004 | Lectura y escritura de datos | Servicio MongoDB | MongoDB; Redis es opcional y no fuente de verdad |

## 3. Detailed Design

Se detallan dos componentes backend con mayor riesgo: ingesta de telemetría y reglas de sesión. El diseño de administración, mapas y visión se mantiene a nivel arquitectónico porque faltan requisitos completos.

### 3.1 Components selected (at least two)

| Component | Why it was selected (risk, complexity, centrality to the drivers) |
|---|---|
| Ingesta MQTT | Recibe observaciones que pueden duplicarse y debe separar fallos RFID de no detecciones sanas. |
| Sesiones y alertas | Implementa el conteo de ausencias, la alerta única por incidente y el cierre correcto de sesión. |

### 3.2 Class Diagram(s)

**Ingesta de telemetría**

El servicio valida el contrato y transforma cada mensaje en un resultado tipado. La generalización distingue una lectura con lector sano de un fallo técnico, pues tienen efectos distintos sobre el monitoreo.

```mermaid
classDiagram
    class TelemetryIngestionService {
        -messages : TelemetryMessageRepository
        -monitoring : MonitoringObservationPort
        +accept(observation : TagObservation) IngestionResult
    }
    class TagObservation {
        +schemaVersion : int
        +messageId : String
        +nodeId : String
        +tagHash : String
        +readerHealthy : bool
        +detected : bool
        +observedAt : Instant
        +errorCode : String
    }
    class TelemetryMessageRepository {
        <<interface>>
        +claim(messageId : String) bool
    }
    class MonitoringObservationPort {
        <<interface>>
        +processValidated(outcome : ObservationOutcome) void
    }
    class ObservationOutcome {
        <<abstract>>
        -messageId : String
        -observedAt : Instant
    }
    class TagScanOutcome {
        -tagHash : String
        -detected : bool
    }
    class ReaderFaultOutcome {
        -errorCode : String
    }
    class IngestionResult {
        <<enumeration>>
        ACCEPTED
        DUPLICATE
        REJECTED
    }

    ObservationOutcome <|-- TagScanOutcome : tipo de observación
    ObservationOutcome <|-- ReaderFaultOutcome : tipo de observación
    TelemetryIngestionService "1" --> "1" TelemetryMessageRepository : deduplica
    TelemetryIngestionService "1" --> "1" MonitoringObservationPort : entrega
    TelemetryIngestionService ..> TagObservation : valida
```

![Diagrama de clases de ingesta de telemetría](diagrams/ingestion.jpg)

**Reglas de sesión**

`AbsenceIncident` pertenece a una sesión y no existe sin ella, por eso se usa composición. Estudiante y bicicleta no se modelan aquí como clases: son identificadores de otros módulos y no son propiedad de la sesión.

```mermaid
classDiagram
    class MonitoringUseCaseService {
        -sessions : MonitoringSessionRepository
        -notifier : InAppNotificationPort
        -missThreshold : int
        +start(studentId : String, bicycleId : String) MonitoringSession
        +processValidated(outcome : ObservationOutcome) void
        +stop(studentId : String, sessionId : String) StopResult
    }
    class MonitoringSession {
        -sessionId : String
        -studentId : String
        -tagHash : String
        -status : SessionStatus
        -consecutiveMisses : int
        +recordDetected(at : Instant) void
        +recordMiss(at : Instant, threshold : int) bool
        +close(at : Instant) void
        +isActive() bool
    }
    class AbsenceIncident {
        -openedAt : Instant
        -alertCreated : bool
        +markAlertCreated() void
        +close(at : Instant) void
    }
    class MonitoringSessionRepository {
        <<interface>>
        +findActiveByTagHash(tagHash : String) List~MonitoringSession~
        +save(session : MonitoringSession) void
    }
    class InAppNotificationPort {
        <<interface>>
        +create(sessionId : String, studentId : String) DeliveryResult
    }
    class MonitoringObservationPort {
        <<interface>>
        +processValidated(outcome : ObservationOutcome) void
    }
    class ObservationOutcome {
        <<abstract>>
    }
    class TagScanOutcome {
        -tagHash : String
        -detected : bool
    }
    class ReaderFaultOutcome {
        -errorCode : String
    }
    class SessionStatus {
        <<enumeration>>
        ACTIVE
        FINISHED
    }
    class StopResult {
        <<enumeration>>
        CLOSED
        NO_ACTIVE_SESSION
    }
    class DeliveryResult {
        <<enumeration>>
        SAVED
        FAILED
    }

    ObservationOutcome <|-- TagScanOutcome
    ObservationOutcome <|-- ReaderFaultOutcome
    MonitoringUseCaseService ..|> MonitoringObservationPort : implementa
    MonitoringSession "1" *-- "0..*" AbsenceIncident : contiene
    MonitoringUseCaseService "1" --> "1" MonitoringSessionRepository : usa
    MonitoringUseCaseService "1" --> "1" InAppNotificationPort : crea alerta
    MonitoringUseCaseService ..> ObservationOutcome : procesa
    MonitoringUseCaseService ..> StopResult : devuelve
    MonitoringSession "1" --> "1" SessionStatus : tiene
    InAppNotificationPort ..> DeliveryResult : devuelve
```

![Diagrama de clases de monitoreo](diagrams/monitoreo.jpg)

Una bicicleta puede tener varias sesiones históricas, pero solo una sesión activa por etiqueta (RF-14). La persistencia debe hacer cumplir esa unicidad; si aparecen varias sesiones activas, se trata como error de integridad.

### 3.3 Class Responsibilities

| Class | Component it belongs to | Responsibility | Key collaborators |
|---|---|---|---|
| `TelemetryIngestionService` | Ingesta MQTT | Validar, deduplicar y clasificar observaciones. | Repositorio de mensajes, puerto de monitoreo |
| `TagObservation` | Ingesta MQTT | Transportar los campos recibidos del nodo. | Servicio de ingesta |
| `TelemetryMessageRepository` | Ingesta MQTT | Reclamar un `messageId` una sola vez. | Servicio de ingesta |
| `MonitoringObservationPort` | Ingesta MQTT / sesiones | Contrato entre ingesta y reglas de sesión. | Ingesta y servicio de monitoreo |
| `ObservationOutcome` | Ingesta MQTT / sesiones | Representar un resultado validado. | Resultados de lectura o fallo |
| `TagScanOutcome` | Ingesta MQTT | Representar detección o no detección con lector sano. | Servicio de monitoreo |
| `ReaderFaultOutcome` | Ingesta MQTT | Representar fallo del lector sin contar una ausencia. | Servicio de monitoreo |
| `IngestionResult` | Ingesta MQTT | Informar aceptación, duplicado o rechazo. | Servicio de ingesta |
| `MonitoringUseCaseService` | Sesiones y alertas | Coordinar inicio, procesamiento, cierre y notificación. | Sesión, repositorio, puerto de notificación |
| `MonitoringSession` | Sesiones y alertas | Mantener estado y contador; reiniciar al detectar y cerrar incidentes. | Incidente de ausencia, servicio de monitoreo |
| `AbsenceIncident` | Sesiones y alertas | Registrar una racha de ausencia y si ya generó alerta. | Sesión de monitoreo |
| `MonitoringSessionRepository` | Sesiones y alertas | Buscar y guardar sesiones; debe imponer unicidad activa por etiqueta. | Servicio de monitoreo |
| `InAppNotificationPort` | Sesiones y alertas | Crear y persistir una alerta interna. | Servicio de monitoreo |
| `SessionStatus` | Sesiones y alertas | Distinguir una sesión activa de una finalizada. | Sesión de monitoreo |
| `StopResult` | Sesiones y alertas | Informar cierre o ausencia de sesión activa. | Servicio de monitoreo |
| `DeliveryResult` | Sesiones y alertas | Informar si la alerta se guardó o falló. | Puerto de notificación |

### 3.4 Behavior of one key operation

```text
processValidated(outcome):
  si outcome es ReaderFaultOutcome: registrar fallo; retornar
  sesiones := buscar sesiones activas por tagHash
  si sesiones.size > 1: informar error de integridad; retornar
  si sesiones está vacía: retornar
  sesión := única sesión
  si outcome indica detección: reiniciar contador; cerrar incidente; guardar; retornar
  alertar := sesión.recordMiss(fecha, umbral = 3)
  guardar sesión
  si alertar y notifier.create(...) falla: registrar fallo sin afirmar entrega
```

## 4. Design Quality — Cohesion, Coupling, Information Hiding

| Question | Your answer, with evidence from your design |
|---|---|
| **Cohesion:** do the responsibilities inside each class or component belong together? | Sí. La ingesta valida y deduplica; `MonitoringSession` controla estado y ausencias; el servicio coordina casos de uso. Ninguno ejecuta la CLI RFID ni consulta directamente al proveedor de mapas. |
| **Coupling:** how far does a change in one element spread? Where are the strongest dependencies? | Ingesta depende de `MonitoringObservationPort`, no de los campos internos de la sesión. El contrato MQTT y la persistencia son dependencias importantes; un cambio del contrato requiere coordinación entre nodo e ingesta. |
| **Information hiding:** what did you keep private or internal, and why? | El contador, estado e incidentes son privados. La interfaz de monitoreo expone operaciones, no el mecanismo de conteo. El EPC, credenciales y detalles de MongoDB no forman parte de la respuesta pública al estudiante. |

**At least one real finding** (a problem you found in your own design) **and what you changed or would change:**
> El primer boceto mezclaba actores (`Bikes`) y hardware con componentes de software, y permitía que el monitoreo dependiera directamente del lector RFID. Se corrigió el límite del sistema y se separó la ingesta del conteo de ausencias; así, un cambio de lector no obliga a cambiar las reglas de sesión.

## 5. Design Decisions & Decision Record

### Decision A — Architectural

| | |
|---|---|
| **Context** (requirement, constraint or problem that motivated it) | El nodo Raspberry Pi tiene recursos limitados, las imágenes no deben salir del borde y RF-15 exige separar fallos del lector de no detecciones. MQTT puede duplicar mensajes (ADR-0003). |
| **Decision** | Procesar imágenes y lecturas en el borde; publicar observaciones versionadas por MQTT; mantener sesiones y alertas en el backend. |
| **Rationale** (why it is reasonable here) | Evita transmitir imágenes y centraliza las reglas de sesión para ambas interfaces. |
| **Trade-off accepted** | Sin conexión, la información del backend puede quedar desactualizada; QoS 1 requiere deduplicación y la recuperación del nodo sigue pendiente. |

**ADR:** [ADR-0008 — Observaciones en el borde y monitoreo administrado por la nube](docs/decisions/ADR-0008-edge-observations-cloud-monitoring.md), registra esta decisión.

### Decision B — Detailed design

| | |
|---|---|
| **Context** | RF-07–RF-10 exigen contar ausencias sanas consecutivas, reiniciar al detectar y evitar alertas repetidas; RF-15 separa fallos del lector. |
| **Decision** | Mantener el contador y los incidentes dentro de `MonitoringSession`; la ingesta clasifica el resultado antes de entregarlo al monitoreo. |
| **Rationale** | La sesión controla su propio estado y no depende del dispositivo ni del formato MQTT para aplicar las reglas. |
| **Trade-off accepted** | Se necesita coordinar de forma atómica la deduplicación del mensaje y el guardado de la sesión; la estrategia concreta está pendiente. |

### ADR

La Decisión A está registrada en `docs/decisions/ADR-0008-edge-observations-cloud-monitoring.md`.

## 6. Traceability

| Requirement ID | Use Case | Component(s) | Class(es) |
|---|---|---|---|
| RF-01, RF-03–RF-05, RF-11, RF-13 | Identificar usuario; iniciar, consultar y detener monitoreo | Interfaz de estudiantes; API HTTP; sesiones y alertas | `MonitoringUseCaseService`, `MonitoringSession`, `MonitoringSessionRepository`, `SessionStatus`, `StopResult` |
| RF-02, RF-06, RF-15; RNF-06, RNF-09; ADR-0001, ADR-0003 | Leer y reportar observaciones RFID con salud del lector | Adquisición de borde; ingesta MQTT | `TagObservation`, `TelemetryIngestionService`, `TelemetryMessageRepository`, `IngestionResult`, `ObservationOutcome`, `TagScanOutcome`, `ReaderFaultOutcome` |
| RF-07–RF-10, RF-12, RF-14; RNF-07, RNF-14 | Contar ausencias, alertar una vez, reiniciar y respetar el cierre e integridad de sesiones | Ingesta MQTT; sesiones y alertas | `MonitoringObservationPort`, `MonitoringUseCaseService`, `MonitoringSession`, `AbsenceIncident`, `MonitoringSessionRepository`, `InAppNotificationPort`, `DeliveryResult` |
| RNF-01, RNF-02, RNF-11, RNF-12 | Configurar y validar lectura periódica y hardware | Adquisición de borde | Clases detalladas del borde: N/A en este diseño; componente representado a nivel arquitectónico. |
| RNF-03–RNF-05, RNF-08, RNF-10, RNF-13 | Calidad de servicio, privacidad, disponibilidad, presentación y crecimiento | Interfaces; API; sesiones y alertas; persistencia | `MonitoringSession`, `MonitoringSessionRepository`; autenticación, UI y despliegue quedan pendientes de diseño detallado. |
| ADR-0002, ADR-0004, ADR-0007; aclaración de alcance del equipo | Consultar disponibilidad/mapas y administrar usuarios, parqueaderos y nodos | Interfaz de estudiantes; panel administrativo; gestión administrativa; disponibilidad y mapas; adaptadores de persistencia | N/A: no se seleccionaron clases porque faltan requisitos detallados. |

## 7. Optional — AI-Assisted Design Reflection

> Se aceptó modelar por separado una no detección con lector sano y un fallo del lector, para que solo la primera afecte el contador. Se modificó la propuesta al mantener el contador dentro de `MonitoringSession`; se rechazó que el monitoreo invoque directamente la CLI RFID.

## 8. Consistency Checklist

- [x] Cada componente del diagrama aparece en la tabla de responsabilidades.
- [x] Cada clase detallada pertenece a un componente identificado.
- [x] Los componentes se nombran por responsabilidad, no por tecnología.
- [x] Hardware, actores y servicios externos están fuera del límite del software.
- [x] Las capacidades principales conectan interfaces, backend, borde y servicios externos.
- [x] Ambas decisiones incluyen contexto, razón y costo; la Decisión A tiene ADR.
- [x] Los requisitos seleccionados y las clases detalladas aparecen en trazabilidad; las funciones sin requisitos se señalan como pendientes.
- [x] Mermaid se usa como fuente de los diagramas; los JPG previos no se incrustan porque no reflejan exactamente este diseño.

**Pendientes para revisión del equipo:** autenticación y permisos; generación y protección del hash RFID; política transaccional/idempotencia; calibración remota; y requisitos formales para mapas, recomendaciones y administración.

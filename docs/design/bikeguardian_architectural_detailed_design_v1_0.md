# BikeGuardian — Architectural & Detailed Design v1.0

| | |
|---|---|
| **Team** | G6IS (Team 6) |
| **Members** | Fabian Ricardo Tobar Numesqui (@frtobarn); Johan Mateo Velasquez Sarmiento (@mattsar); Juan David Miguez Alba (@D1010A1011); Juan Sebastian Bernal Jimenez (@sebas2404); Rosario Isabel Agudelo Murrillo (@Riam14) |
| **Status** | Ready for review |
| **Date** | 2026-10-19 |
| **Inputs** | `docs/requirements/` (`REQ-USR-002`, `REQ-USR-003`, `REQ-USR-004`, `REQ-USR-005`, `REQ-USR-008`; RNF `RNF-PRD-001..005`, `RNF-ORG-001..003`), Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`), `primerborradordiseño_v1v1.drawio`, Architectural Hypothesis v0.1 (Class 11), Detailed Design v0.1 (Class 12), ADR `0001` a `0010` |

---

## 1. System Overview & Design Drivers

**System purpose** (2–3 sentences, in terms of the need it satisfies)
> **BikeGuardian** permite a la comunidad de biciusuarios y al personal administrativo de la Universidad Nacional de Colombia consultar en tiempo real la disponibilidad exacta de cupos libres en los biciparqueaderos del campus y supervisar la permanencia de las bicicletas estacionadas para alertar tempranamente ante posibles retiros no autorizados. Los nodos de adquisición procesan localmente las imágenes de ocupación y las lecturas de presencia en el borde sin exponer grabaciones personales, enviando observaciones de telemetría al núcleo central que administra el aforo, las sesiones de custodia, las alertas y las vistas de usuario.

**Requirements that shape the structure** *(the ones that most influence the design, not all of them)*

| Requirement / Use Case ID | Why it shapes the structure | Quality attribute, constraint or business rule involved |
|---|---|---|
| **REQ-USR-002** (Sincronización inmediata de cupos disponibles) | Obliga a capturar variaciones de ocupación en el biciparqueadero, procesar el conteo en el borde sin transmitir video al servidor y actualizar la disponibilidad consultable en mapas y paneles. | **Privacidad** (`ADR-0001`, `RNF-ORG-001`, Ley 1581 de 2012: las imágenes nunca salen del nodo), **Consistencia** (`REQ-USR-002` BR-01: relación 1:1 parqueadero–nodo y $\text{Cupos Libres} = \max(0, \text{Capacidad} - \text{Ocupación})$). |
| **REQ-USR-003** (Monitoreo periódico y aislamiento de fallos del lector) | Las lecturas de presencia se originan físicamente en el biciparqueadero y deben ingresar al backend diferenciando una no detección legítima frente a un fallo técnico del equipo lector. | **Tolerancia a fallos e Idempotencia** (`RNF-PRD-003`, `ADR-0003`, `REQ-USR-003` BR-04: un fallo técnico registra *«Error de lectura»* y no incrementa el contador de ausencias). |
| **REQ-USR-003** (Registro e integridad de sesión activa) | Dado que `REQ-USR-001` queda diferido (`ADR-0009`), el inicio de sesión vincula directamente al estudiante autenticado, su bicicleta y su etiqueta identificadora bajo un identificador temporal único. | **Integridad y Concurrencia** (`REQ-USR-003` BR-01, `RNF-ORG-002`: una misma bicicleta/etiqueta no puede tener más de una sesión de monitoreo activa simultáneamente). |
| **REQ-USR-003** y **REQ-USR-004** (Conteo consecutivo, alerta única y cierre voluntario) | Exige mantener estado por sesión para contar ausencias consecutivas, disparar una única alerta al tercer fallo consecutivo con lector sano, reiniciar el contador si reaparece y silenciar alertas al cerrar sesión. | **Confiabilidad y Oportunidad** (`REQ-USR-003` BR-02 y BR-03, `RNF-PRD-002`, `RNF-PRD-003`: alerta en $\le 10\text{ s}$ tras 3 fallos consecutivos; cero alertas repetidas por un mismo incidente activo o tras cierre confirmado). |
| **REQ-USR-006 / REQ-USR-008** (Consultas de mapa/recomendación y administración de parqueaderos/nodos) | Separa las interfaces y flujos de consulta/monitoreo del estudiante frente a la gestión de capacidades, bicicletas y nodos realizada por el personal administrativo. | **Mantenibilidad y Separación de Responsabilidades** (`ADR-0002`, `ADR-0004`, `ADR-0007`: desacoplamiento entre vistas clientes, lógica de dominio, adaptadores de datos y servicios externos). |

---

## 2. Architectural Design

*(Outward-facing: what are the major parts, what is each responsible for, how do they interact?)*

### 2.1 System Context & Boundary

El límite del sistema (`SYS`) comprende las aplicaciones web cliente (`PWA Estudiante` y `Panel Administrativo`), los módulos del `Backend Central (BikeGuardian Core)` y el software del `Agente de Adquisición Edge` ejecutado en cada nodo de parqueadero. Los actores humanos, los dispositivos físicos de captura (cámara USB y lector RFID UHF) y los servicios externos de infraestructura (broker de mensajería, motor de base de datos, caché opcional, proveedor de mapas y proveedor de notificaciones) se encuentran fuera de la frontera de software construido por el equipo.

| Outside the system | Type (actor / external system / hardware) | How the system interacts with it |
|---|---|---|
| **Estudiante / Biciusuario** | Actor | Consulta la disponibilidad de cupos libres en el mapa/listado e inicia, supervisa o finaliza voluntariamente la sesión de monitoreo de su bicicleta a través de la `PWA Estudiante`. |
| **Personal / Administrador** | Actor | Registra y administra biciparqueaderos, capacidades máximas, asociación 1:1 con nodos y conciliación de anomalías operativas a través del `Panel Administrativo`. |
| **Cámara USB (Visión Local)** | Hardware | Entrega cuadros de video en crudo al `Agente de Adquisición de Borde` para el cálculo local de ocupación; las imágenes se descartan inmediatamente en el nodo (`ADR-0001`). |
| **Lector RFID UHF (Escaneo Puntual)** | Hardware | Entrega lecturas periódicas de etiquetas (`EPC`) y reportes de salud operativa del hardware al `Agente de Adquisición de Borde`. |
| **Broker MQTT** | External system | Transporta de forma asíncrona las observaciones de telemetría JSON publicadas por el `Agente de Adquisición de Borde` hacia el componente de `Ingesta de Telemetría y Nodos` (`QoS 1`). |
| **Servicio MongoDB** | External system | Almacena de manera persistente como única fuente de verdad (`ADR-0004`) los usuarios, bicicletas/etiquetas, biciparqueaderos/nodos, sesiones de monitoreo, incidentes y mensajes deduplicados. |
| **Caché Redis (Opcional)** | External system | Almacena temporalmente estados de lectura rápida mediante el adaptador de caché sin sustituir a MongoDB como fuente de verdad. |
| **Proveedor de Mapas (MapLibre / API)** | External system | Suministra recursos cartográficos y capas base del campus al componente de `Consultas de Mapa y Recomendaciones`. |
| **Proveedor Push Notifications** | External system | Recibe solicitudes del `Módulo de Notificaciones` para entregar alertas de posible ausencia y confirmaciones al dispositivo del estudiante. |

### 2.2 Components, Responsibilities & Capabilities

El siguiente diagrama refleja fielmente la arquitectura definida en `primerborradordiseño_v1v1.drawio`, nombrando cada componente dentro del límite `SYS` por su responsabilidad funcional y etiquetando cada conector con la capacidad solicitada o provista:

```mermaid
flowchart TB
    %% ACTORES EXTERNOS
    Student(["👤 Estudiante / Biciusuario"])
    Staff(["👤 Personal / Administrador"])

    %% HARDWARE EXTERNO EN EL PARQUEADERO
    CAM["📷 Cámara USB (Hardware)"]
    RFID["🏷️ Lector RFID UHF (Hardware)"]

    %% SERVICIOS EXTERNOS DE INFRAESTRUCTURA
    BROKER[("📫 Broker MQTT")]
    MONGO[("🗄️ Servicio MongoDB")]
    REDIS[("⚡ Caché Redis (Opcional)")]
    MAPS_EXT["🗺️ Proveedor de Mapas (MapLibre/API)"]
    PUSH_EXT["📲 Proveedor Push Notifications"]

    %% FRONTERA DEL SISTEMA (SOFTWARE CONTROLADO POR EL EQUIPO)
    subgraph SYS["BikeGuardian System Boundary"]
        
        subgraph CLIENTS["Aplicaciones Cliente (Presentación)"]
            PWA["Interfaz Web de Estudiantes (PWA)"]
            ADMIN_UI["Panel Administrativo (Staff UI)"]
        end

        subgraph EDGE["Nodo de Borde (Adquisición Local)"]
            EDGE_AGENT["Agente de Adquisición de Borde (Visión Local y Escaneo)"]
        end

        subgraph BACKEND["Backend Central (BikeGuardian Core)"]
            API["Enrutador y Validador de Solicitudes HTTP"]
            USERS["Gestión de Usuarios"]
            BIKES["Gestión de Bicicletas y Etiquetas"]
            PARKING["Administración de Parqueaderos y Nodos"]
            TELEMETRY["Ingesta y Validación de Telemetría"]
            MONITOR["Gestión de Sesiones y Alertas de Monitoreo"]
            MAP_QUERY["Consultas de Mapa, Disponibilidad y Recomendaciones"]
            PERSIST_ADAPTER["Adaptadores de Persistencia y Estado"]
            NOTIF_ADAPTER["Adaptador de Despacho de Notificaciones"]
        end
    end

    %% INTERACCIONES ACTORES -> CLIENTES
    Student -->|"Consultar disponibilidad / Iniciar o detener monitoreo"| PWA
    Staff -->|"Administrar parqueaderos, capacidades y nodos"| ADMIN_UI

    %% INTERACCIONES CLIENTES -> API BACKEND
    PWA -->|"Solicitar operaciones de estudiante (HTTP/JSON)"| API
    ADMIN_UI -->|"Solicitar operaciones administrativas (HTTP/JSON)"| API

    %% ENRUTAMIENTO INTERNO DESDE API
    API -->|"Autenticar y consultar usuarios"| USERS
    API -->|"Registrar y asociar bicicletas/etiquetas"| BIKES
    API -->|"Configurar parqueaderos, capacidades y nodos"| PARKING
    API -->|"Iniciar, consultar y cerrar sesión de monitoreo"| MONITOR
    API -->|"Consultar cupos libres y rutas sugeridas"| MAP_QUERY

    %% FLUJO DE HARDWARE Y BORDE -> BROKER -> INGESTA BACKEND
    CAM -->|"Entregar cuadros para conteo local"| EDGE_AGENT
    RFID -->|"Entregar lecturas de etiquetas y salud del lector"| EDGE_AGENT
    EDGE_AGENT -->|"Publicar telemetría versionada (JSON)"| BROKER
    BROKER -->|"Entregar eventos de telemetría (MQTT QoS 1)"| TELEMETRY

    %% DISTRIBUCIÓN DE TELEMETRÍA VALIDADA EN BACKEND
    TELEMETRY -->|"Entregar observaciones de presencia/fallo validadas"| MONITOR
    TELEMETRY -->|"Actualizar conteo de ocupación y salud de nodo"| PARKING

    %% USO DE ADAPTADORES DE PERSISTENCIA Y NOTIFICACIONES
    USERS -->|"Leer/guardar usuarios"| PERSIST_ADAPTER
    BIKES -->|"Leer/guardar bicicletas y etiquetas"| PERSIST_ADAPTER
    PARKING -->|"Leer/guardar capacidades, ocupación y nodos"| PERSIST_ADAPTER
    TELEMETRY -->|"Reclamar messageId único"| PERSIST_ADAPTER
    MONITOR -->|"Leer/guardar sesiones, incidentes y alertas"| PERSIST_ADAPTER
    MAP_QUERY -->|"Consultar disponibilidad actual de parqueaderos"| PERSIST_ADAPTER
    MONITOR -->|"Solicitar envío de alerta de ausencia o confirmación"| NOTIF_ADAPTER

    %% CONEXIÓN CON INFRAESTRUCTURA EXTERNA
    PERSIST_ADAPTER -->|"Persistir y consultar documentos"| MONGO
    PERSIST_ADAPTER -.->|"Leer/actualizar estado en caché (opcional)"| REDIS
    MAP_QUERY -->|"Solicitar recursos cartográficos del campus"| MAPS_EXT
    NOTIF_ADAPTER -->|"Despachar notificaciones push al estudiante"| PUSH_EXT
```

![Diagrama de conectores y componentes](diagrams/modular_design.drawio.png)

| Component | Main responsibility | Requirements / use cases supported | Provided capabilities | Required capabilities | Main dependencies |
|---|---|---|---|---|---|
| **Interfaz Web de Estudiantes (`PWA`)** | Presentar el mapa/listado de cupos disponibles en tiempo real y el estado de la sesión de monitoreo (*En monitoreo*, *Posible ausencia detectada*, *Error de lectura*, *Monitoreo finalizado*); capturar acciones de inicio y cierre de custodia. | `REQ-USR-002`, `REQ-USR-003` (inicio/estado de sesión, confirmaciones), `REQ-USR-004` (cierre), `RNF-PRD-005` (estados legibles), `REQ-USR-006`, `REQ-USR-007` | Interfaz de consulta de cupos y control de sesión para el biciusuario. | Operaciones de sesión, consulta de disponibilidad y recepción de notificaciones. | `Enrutador y Validador HTTP` (`API`), navegador móvil/web. |
| **Panel Administrativo (`ADMIN_UI`)** | Ofrecer al personal administrativo vistas para crear/modificar/eliminar biciparqueaderos, ajustar capacidades máximas, vincular nodos 1:1 y conciliar anomalías operativas (`REQ-USR-005`). | `REQ-USR-002`, `REQ-USR-005`, `REQ-USR-008` | Interfaz de gestión de infraestructura de parqueo y supervisión de nodos. | Operaciones administrativas autorizadas sobre parqueaderos, nodos y usuarios. | `Enrutador y Validador HTTP` (`API`). |
| **Agente de Adquisición de Borde (`EDGE_AGENT`)** | Ejecutar localmente el conteo de bicicletas sobre los cuadros de la cámara (destruyendo el frame de inmediato), escanear etiquetas mediante el lector RFID, verificar la salud del hardware y publicar observaciones versionadas en JSON. | `REQ-USR-002`, `REQ-USR-003` (lectura periódica, salud del lector), `RNF-PRD-002` (intervalo configurable), `RNF-PRD-003` (fallo técnico vs ausencia), `RNF-ORG-003` (compatibilidad/resiliencia), `ADR-0001`, `ADR-0006`, `ADR-0008` | Publicación periódica de telemetría de ocupación, presencia de etiquetas y estado del nodo. | Captura de video local, lectura RFID UHF y transporte de mensajería MQTT. | `Cámara USB`, `Lector RFID UHF`, `Broker MQTT`. |
| **Enrutador y Validador de Solicitudes HTTP (`API`)** | Exponer el punto de entrada HTTP/JSON para las aplicaciones web, validar el formato y autenticación de las peticiones y delegar la ejecución al módulo de negocio correspondiente. | `REQ-USR-002`, `REQ-USR-003` (identificación, inicio de sesión), `REQ-USR-004` (cierre), `REQ-USR-008` | Endpoints HTTP/JSON unificados para clientes web de estudiantes y personal. | Servicios de usuarios, bicicletas, parqueaderos, monitoreo y consultas de mapa. | `USERS`, `BIKES`, `PARKING`, `MONITOR`, `MAP_QUERY`. |
| **Gestión de Usuarios (`USERS`)** | Identificar y administrar la información de cuenta y permisos de estudiantes biciusuarios y personal administrativo bajo políticas de minimización de datos. | `REQ-USR-003` (identificación del estudiante), `RNF-ORG-001`, `RNF-ORG-002` | Verificación de identidad del estudiante y perfiles de acceso. | Almacenamiento persistente de cuentas y credenciales protegidas. | `Adaptadores de Persistencia y Estado` (`PERSIST_ADAPTER`). |
| **Gestión de Bicicletas y Etiquetas (`BIKES`)** | Mantener el registro de bicicletas asociadas a cada estudiante y la vinculación con su etiqueta identificadora (`tagHash`). | `REQ-USR-003` (asociación bicicleta–etiqueta, unicidad de sesión activa), `RNF-ORG-001`, `RNF-ORG-002` | Consulta y validación de pertenencia entre estudiante, bicicleta y etiqueta. | Almacenamiento persistente de bicicletas y etiquetas anonimizadas/hasheadas. | `Adaptadores de Persistencia y Estado` (`PERSIST_ADAPTER`). |
| **Administración de Parqueaderos y Nodos (`PARKING`)** | Gestionar el catálogo de biciparqueaderos, su capacidad máxima, su asociación 1:1 con nodos de borde y el cálculo actualizado de cupos libres ($\max(0, \text{Capacidad} - \text{Ocupación})$). | `REQ-USR-002` (BR-01, BR-02), `REQ-USR-005`, `REQ-USR-008` | Administración de capacidades, conciliación de aforo y actualización de ocupación por parqueadero. | Recepción de telemetría de ocupación/salud de nodo y persistencia de estado. | `Ingesta y Validación de Telemetría` (`TELEMETRY`), `Adaptadores de Persistencia` (`PERSIST_ADAPTER`). |
| **Ingesta y Validación de Telemetría (`TELEMETRY`)** | Suscribirse al broker de mensajería, validar el contrato y versión de los mensajes de los nodos, descartar duplicados (`messageId`) y clasificar las observaciones antes de distribuirlas a monitoreo o parqueaderos. | `REQ-USR-002`, `REQ-USR-003` (lectura/salud), `RNF-PRD-002`, `RNF-PRD-003`, `ADR-0003` | Entrega de observaciones validadas, deduplicadas y tipadas (detección, ausencia, ocupación o fallo técnico). | Suscripción MQTT, reclamo atómico de identificadores de mensaje y puertos de dominio. | `Broker MQTT`, `MONITOR`, `PARKING`, `PERSIST_ADAPTER`. |
| **Gestión de Sesiones y Alertas de Monitoreo (`MONITOR`)** | Orquestar el ciclo de vida de las sesiones de custodia, aplicar la regla de unicidad activa por etiqueta (`REQ-USR-003` BR-01), contabilizar ausencias consecutivas con lector sano (`REQ-USR-003` BR-02), disparar alertas únicas y procesar cierres voluntarios (`REQ-USR-003` BR-03). | `REQ-USR-003` (sesión, conteo, alerta), `REQ-USR-004` (cierre), `RNF-PRD-002`, `RNF-PRD-003`, `RNF-ORG-002` | Creación de sesión con identificador temporal, evaluación de presencia, generación de incidentes y cierre seguro. | Observaciones validadas desde ingesta, persistencia de sesiones y despacho de alertas. | `TELEMETRY`, `PERSIST_ADAPTER`, `NOTIF_ADAPTER`. |
| **Consultas de Mapa, Disponibilidad y Recomendaciones (`MAP_QUERY`)** | Proveer a los clientes el estado consolidado de cupos libres de todos los biciparqueaderos del campus cruzado con la información geográfica del mapa. | `REQ-USR-002` (BR-03, consistencia mapa/lista), `REQ-USR-006`, `REQ-USR-007`, `ADR-0002` | Consulta ágil de disponibilidad en tiempo real y geolocalización de parqueaderos con cupo ($>0$). | Lectura de capacidades/ocupación vigentes y recursos cartográficos externos. | `PERSIST_ADAPTER`, `Proveedor de Mapas` (`MAPS_EXT`). |
| **Adaptadores de Persistencia y Estado (`PERSIST_ADAPTER`)** | Aislar la lógica de negocio de los detalles técnicos del motor de base de datos documental y de la capa de caché opcional. | `REQ-USR-002`, `REQ-USR-003` (persistencia de sesión/estado), `RNF-ORG-001`, `ADR-0004` | Repositorios de lectura/escritura transaccional e idempotente para todos los módulos del backend. | Conectividad con motor de base de datos principal y servicio de caché opcional. | `Servicio MongoDB`, `Caché Redis (Opcional)`. |
| **Adaptador de Despacho de Notificaciones (`NOTIF_ADAPTER`)** | Encapsular la creación de notificaciones internas y el envío hacia el proveedor externo de mensajes push sin acoplar el dominio de monitoreo al protocolo del proveedor. | `REQ-USR-003` (confirmaciones y alertas; Escenarios 6 y 7), `RNF-PRD-002`, `RNF-PRD-003` | Envío de confirmaciones de sesión y alertas de posible ausencia con reporte de estado de entrega (`SAVED_AND_SENT` / `DELIVERY_FAILED`). | Servicio externo de mensajería push y persistencia de alertas. | `Proveedor Push Notifications` (`PUSH_EXT`). |

---

## 3. Detailed Design

*(Inward-facing: how is each selected component designed internally?)*

### 3.1 Components selected (at least two)

Se seleccionan tres componentes centrales del backend que concentran el mayor riesgo técnico y las reglas de negocio críticas de `REQ-USR-002` y `REQ-USR-003`:

| Component | Why it was selected (risk, complexity, centrality to the drivers) |
|---|---|
| **Ingesta y Validación de Telemetría (`TELEMETRY`)** | Es la frontera de entrada para todos los eventos asíncronos de los nodos de borde (`QoS 1`). Debe garantizar idempotencia frente a mensajes MQTT duplicados (`ADR-0003`), separar estrictamente los fallos técnicos del hardware frente a ausencias de lectura (`REQ-USR-003` BR-04 / `RNF-PRD-003`) y enrutar observaciones de conteo visual hacia el control de cupos (`REQ-USR-002`). |
| **Gestión de Sesiones y Alertas de Monitoreo (`MONITOR`)** | Encapsula la máquina de estados crítica de `REQ-USR-003`: unicidad de sesión activa por etiqueta (BR-01), conteo exacto de 3 ausencias consecutivas con lector sano (BR-02), reinicio automático ante reaparición (Escenario 2 de `REQ-USR-003`), prevención de alertas duplicadas por un mismo incidente (`RNF-PRD-003`) y silenciamiento inmediato al cerrar sesión (`BR-03`). |
| **Administración de Parqueaderos y Nodos (`PARKING`)** | Gobierna la exactitud de `REQ-USR-002`: mantiene el vínculo 1:1 entre cada biciparqueadero y su nodo físico, recalcula de forma segura los cupos libres acotando anomalías ($\max(0, \text{Capacidad} - \text{Ocupación})$) y expone el estado de lleno (`100%`) o desactualización. |

### 3.2 Class Diagram(s)

**Diagrama 1 — Componente de Ingesta y Validación de Telemetría (`TELEMETRY`) y su conexión con Parqueaderos (`PARKING`)**

El servicio `TelemetryIngestionService` valida el esquema del payload JSON recibido del nodo, garantiza su procesamiento único mediante `TelemetryMessageRepository` y transforma la carga cruda en un resultado de dominio tipado (`ObservationOutcome`), utilizando generalización para distinguir entre una lectura de etiqueta con lector sano (`TagScanOutcome`), un reporte de conteo de ocupación por visión local (`OccupancyCountOutcome`) y una falla técnica del hardware (`ReaderFaultOutcome`).

```mermaid
classDiagram
    class TelemetryIngestionService {
        -messages : TelemetryMessageRepository
        -monitoringPort : MonitoringObservationPort
        -parkingPort : ParkingOccupancyPort
        +accept(observation : NodeTelemetryPayload) IngestionResult
    }

    class NodeTelemetryPayload {
        +schemaVersion : int
        +messageId : String
        +nodeId : String
        +tagHash : String
        +occupiedCount : int
        +readerHealthy : bool
        +cameraHealthy : bool
        +detected : bool
        +observedAt : Instant
        +errorCode : String
    }

    class TelemetryMessageRepository {
        <<interface>>
        +claim(messageId : String, receivedAt : Instant) bool
    }

    class MonitoringObservationPort {
        <<interface>>
        +processValidated(outcome : ObservationOutcome) ObservationProcessingSummary
    }

    class ParkingOccupancyPort {
        <<interface>>
        +updateFromObservation(outcome : ObservationOutcome) void
    }

    class ObservationOutcome {
        <<abstract>>
        -messageId : String
        -nodeId : String
        -observedAt : Instant
        +getMessageId() String
        +getNodeId() String
        +getObservedAt() Instant
    }

    class TagScanOutcome {
        -tagHash : String
        -detected : bool
        +getTagHash() String
        +isDetected() bool
    }

    class OccupancyCountOutcome {
        -occupiedCount : int
        +getOccupiedCount() int
    }

    class ReaderFaultOutcome {
        -errorCode : String
        +getErrorCode() String
    }

    class IngestionResult {
        <<enumeration>>
        ACCEPTED
        DUPLICATE
        REJECTED
    }

    class ParkingAvailabilityService {
        -lots : BicycleParkingLotRepository
        +updateFromObservation(outcome : ObservationOutcome) void
        +reconcileCapacity(lotId : String, newCapacity : int) BicycleParkingLot
    }

    class BicycleParkingLot {
        -lotId : String
        -name : String
        -assignedNodeId : String
        -maxCapacity : int
        -currentOccupied : int
        -availabilityStatus : LotStatus
        -lastUpdatedAt : Instant
        +applyOccupancy(occupiedCount : int, at : Instant) void
        +markNodeFault(at : Instant) void
        +getAvailableSpots() int
        +isFull() bool
    }

    class BicycleParkingLotRepository {
        <<interface>>
        +findByNodeId(nodeId : String) BicycleParkingLot
        +findById(lotId : String) BicycleParkingLot
        +findAllActiveLots() List~BicycleParkingLot~
        +save(lot : BicycleParkingLot) void
    }

    class LotStatus {
        <<enumeration>>
        AVAILABLE
        FULL
        READ_ERROR
        DISABLED
    }

    ObservationOutcome <|-- TagScanOutcome : especializa lectura RFID
    ObservationOutcome <|-- OccupancyCountOutcome : especializa conteo visual
    ObservationOutcome <|-- ReaderFaultOutcome : especializa fallo técnico
    TelemetryIngestionService "1" --> "1" TelemetryMessageRepository : deduplica con
    TelemetryIngestionService "1" --> "1" MonitoringObservationPort : entrega presencia a
    TelemetryIngestionService "1" --> "1" ParkingOccupancyPort : entrega aforo a
    TelemetryIngestionService ..> NodeTelemetryPayload : valida
    TelemetryIngestionService ..> IngestionResult : retorna
    ParkingAvailabilityService ..|> ParkingOccupancyPort : implementa
    ParkingAvailabilityService "1" --> "1" BicycleParkingLotRepository : persiste en
    ParkingAvailabilityService ..> BicycleParkingLot : actualiza
    BicycleParkingLot "1" --> "1" LotStatus : tiene estado
```

**Diagrama 2 — Componente de Gestión de Sesiones y Alertas de Monitoreo (`MONITOR`)**

`AbsenceIncident` representa una racha de ausencia detectada dentro de una sesión de monitoreo específica y no tiene sentido ni ciclo de vida fuera de ella, por lo que se modela mediante **composición** (`*--`) con `MonitoringSession`. Las entidades de usuario y bicicleta pertenecen a los componentes `USERS` y `BIKES` respectivamente, por lo que dentro de `MonitoringSession` se referencian únicamente por sus identificadores inmutables (`studentId`, `tagHash`) para mantener bajo acoplamiento. La jerarquía `ObservationOutcome` se incluye explícitamente con todos sus atributos para evitar cualquier ambigüedad en la firma de `processValidated(outcome : ObservationOutcome)`.

```mermaid
classDiagram
    class MonitoringUseCaseService {
        -sessions : MonitoringSessionRepository
        -notifier : NotificationDispatchPort
        -missThreshold : int
        +start(studentId : String, bicycleId : String, tagHash : String) MonitoringSession
        +processValidated(outcome : ObservationOutcome) ObservationProcessingSummary
        +stop(studentId : String, sessionId : String) StopResult
    }

    class MonitoringSession {
        -sessionId : String
        -temporaryTokenHash : String
        -studentId : String
        -tagHash : String
        -nodeId : String
        -status : SessionStatus
        -consecutiveMisses : int
        -lastObservedAt : Instant
        +recordDetected(at : Instant) void
        +recordMiss(at : Instant, threshold : int) bool
        +recordReaderFault(at : Instant) void
        +close(at : Instant) void
        +isActive() bool
    }

    class AbsenceIncident {
        -incidentId : String
        -openedAt : Instant
        -closedAt : Instant
        -alertDispatched : bool
        +markAlertDispatched() void
        +isAlertDispatched() bool
        +close(at : Instant) void
    }

    class MonitoringSessionRepository {
        <<interface>>
        +findActiveByTagHash(tagHash : String) List~MonitoringSession~
        +findActiveByNodeId(nodeId : String) List~MonitoringSession~
        +findByIdAndStudent(sessionId : String, studentId : String) MonitoringSession
        +save(session : MonitoringSession) void
    }

    class NotificationDispatchPort {
        <<interface>>
        +sendAbsenceAlert(sessionId : String, studentId : String) DeliveryResult
        +sendSessionConfirmation(sessionId : String, studentId : String, state : SessionStatus) DeliveryResult
    }

    class MonitoringObservationPort {
        <<interface>>
        +processValidated(outcome : ObservationOutcome) ObservationProcessingSummary
    }

    class ObservationOutcome {
        <<abstract>>
        -messageId : String
        -nodeId : String
        -observedAt : Instant
        +getMessageId() String
        +getNodeId() String
        +getObservedAt() Instant
    }

    class TagScanOutcome {
        -tagHash : String
        -detected : bool
        +getTagHash() String
        +isDetected() bool
    }

    class ReaderFaultOutcome {
        -errorCode : String
        +getErrorCode() String
    }

    class SessionStatus {
        <<enumeration>>
        IN_MONITORING
        POSSIBLE_ABSENCE_DETECTED
        READ_ERROR
        MONITORING_FINISHED
    }

    class StopResult {
        <<enumeration>>
        CLOSED
        NO_ACTIVE_SESSION
    }

    class DeliveryResult {
        <<enumeration>>
        SAVED_AND_SENT
        DELIVERY_FAILED
        NOT_APPLICABLE
    }

    class ObservationProcessingSummary {
        +actionTaken : ProcessingAction
        +resultingSessionStatus : SessionStatus
        +currentConsecutiveMisses : int
        +notificationResult : DeliveryResult
    }

    class ProcessingAction {
        <<enumeration>>
        SESSION_RESET_DETECTED
        MISS_INCREMENTED
        ABSENCE_ALERT_TRIGGERED
        READER_FAULT_RECORDED
        NO_ACTIVE_SESSION_IGNORED
    }

    ObservationOutcome <|-- TagScanOutcome : especializa lectura RFID
    ObservationOutcome <|-- ReaderFaultOutcome : especializa fallo técnico
    MonitoringUseCaseService ..|> MonitoringObservationPort : implementa
    MonitoringUseCaseService ..> ObservationOutcome : recibe y evalúa
    MonitoringUseCaseService ..> ObservationProcessingSummary : retorna resumen de
    ObservationProcessingSummary "1" --> "1" ProcessingAction : clasifica con
    ObservationProcessingSummary "1" --> "1" DeliveryResult : reporta entrega
    MonitoringSession "1" *-- "0..*" AbsenceIncident : contiene historial de
    MonitoringUseCaseService "1" --> "1" MonitoringSessionRepository : consulta y guarda en
    MonitoringUseCaseService "1" --> "1" NotificationDispatchPort : notifica mediante
    MonitoringSession "1" --> "1" SessionStatus : exhibe estado
    MonitoringUseCaseService ..> StopResult : retorna al cerrar
    NotificationDispatchPort ..> DeliveryResult : informa entrega
```

### 3.3 Class Responsibilities

| Class | Component it belongs to | Responsibility | Key collaborators |
|---|---|---|---|
| `TelemetryIngestionService` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Validar el esquema del mensaje MQTT, reclamar unicidad por `messageId` y clasificar la observación en resultado de presencia, conteo de aforo o fallo técnico del nodo. | `TelemetryMessageRepository`, `MonitoringObservationPort`, `ParkingOccupancyPort`, `NodeTelemetryPayload` |
| `NodeTelemetryPayload` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Transportar los atributos crudos publicados por el `Agente de Adquisición de Borde` (`schemaVersion`, `messageId`, `nodeId`, `tagHash`, `occupiedCount`, `readerHealthy`). | `TelemetryIngestionService` |
| `TelemetryMessageRepository` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Garantizar idempotencia reclamando cada `messageId` una única vez en persistencia antes de procesar efectos de dominio (`ADR-0003`). | `TelemetryIngestionService`, `Adaptadores de Persistencia` |
| `ObservationOutcome` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Abstracción base inmutable de cualquier observación de borde ya validada y deduplicada con su marca de tiempo (`observedAt`) y nodo de origen (`nodeId`). | `TagScanOutcome`, `OccupancyCountOutcome`, `ReaderFaultOutcome` |
| `TagScanOutcome` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Representar el resultado de una verificación periódica de etiqueta RFID (`detected = true/false`) emitida por un lector sano. | `MonitoringUseCaseService` |
| `OccupancyCountOutcome` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Representar el conteo de bicicletas estacionadas (`occupiedCount`) calculado por visión local en el nodo para sincronizar cupos (`REQ-USR-002`). | `ParkingAvailabilityService` |
| `ReaderFaultOutcome` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Representar una anomalía o caída de comunicación en el hardware del nodo (`errorCode`) para aislarla del conteo de ausencias (`REQ-USR-003` BR-04 / `RNF-PRD-003`). | `MonitoringUseCaseService`, `ParkingAvailabilityService` |
| `IngestionResult` | `Ingesta y Validación de Telemetría (TELEMETRY)` | Enumerar el veredicto de ingesta (`ACCEPTED`, `DUPLICATE`, `REJECTED`) para trazabilidad y auditoría. | `TelemetryIngestionService` |
| `ParkingOccupancyPort` | `Administración de Parqueaderos y Nodos (PARKING)` | Contrato de entrada para recibir actualizaciones de ocupación o fallos de nodo desde el componente de ingesta. | `TelemetryIngestionService`, `ParkingAvailabilityService` |
| `ParkingAvailabilityService` | `Administración de Parqueaderos y Nodos (PARKING)` | Coordinar la actualización inmediata de cupos disponibles de un biciparqueadero a partir de observaciones de borde o ajustes administrativos. | `BicycleParkingLotRepository`, `BicycleParkingLot` |
| `BicycleParkingLot` | `Administración de Parqueaderos y Nodos (PARKING)` | Entidad de dominio que hace cumplir `BR-01` y `BR-02` de `REQ-USR-002`: calcula $\max(0, \text{maxCapacity} - \text{currentOccupied})$ y determina si está `AVAILABLE`, `FULL` o en `READ_ERROR`. | `ParkingAvailabilityService`, `LotStatus` |
| `BicycleParkingLotRepository` | `Administración de Parqueaderos y Nodos (PARKING)` | Buscar biciparqueaderos por su identificador o por su relación 1:1 con `nodeId`, listar los activos y persistir los cambios de disponibilidad. | `ParkingAvailabilityService`, `Adaptadores de Persistencia` |
| `LotStatus` | `Administración de Parqueaderos y Nodos (PARKING)` | Representar los estados visibles de un biciparqueadero (`AVAILABLE`, `FULL`, `READ_ERROR`, `DISABLED`). | `BicycleParkingLot` |
| `MonitoringObservationPort` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Contrato que desacopla la ingesta MQTT de la implementación concreta de las reglas de sesión y alertas. | `TelemetryIngestionService`, `MonitoringUseCaseService` |
| `MonitoringUseCaseService` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Coordinar el inicio de sesión (validando unicidad activa, `REQ-USR-003` BR-01), la evaluación de observaciones periódicas, el despacho de alertas únicas y el cierre voluntario (`REQ-USR-004`). | `MonitoringSession`, `MonitoringSessionRepository`, `NotificationDispatchPort` |
| `MonitoringSession` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Proteger las invariantes de la sesión: incrementar o reiniciar `consecutiveMisses`, abrir o cerrar `AbsenceIncident`, transicionar `SessionStatus` e impedir alertas tras el cierre (`BR-03`). | `AbsenceIncident`, `SessionStatus`, `MonitoringUseCaseService` |
| `AbsenceIncident` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Registrar el ciclo de vida de una incidencia de ausencia tras alcanzar el umbral de 3 fallos y recordar si ya disparó notificación para evitar alertas duplicadas (`RNF-PRD-003`). | `MonitoringSession` |
| `MonitoringSessionRepository` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Recuperar sesiones activas por `tagHash` o por `nodeId` y almacenar sesiones imponiendo a nivel de persistencia que solo exista una sesión activa por `tagHash` (`REQ-USR-003` BR-01). | `MonitoringUseCaseService`, `Adaptadores de Persistencia` |
| `NotificationDispatchPort` | `Adaptador de Despacho de Notificaciones (NOTIF_ADAPTER)` | Contrato de salida para persistir alertas internas y solicitar su entrega push sin exponer detalles del proveedor externo. | `MonitoringUseCaseService`, `DeliveryResult` |
| `SessionStatus` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Estandarizar los cuatro estados comprensibles exigidos por `RNF-PRD-005`: `IN_MONITORING`, `POSSIBLE_ABSENCE_DETECTED`, `READ_ERROR` y `MONITORING_FINISHED`. | `MonitoringSession` |
| `StopResult` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Informar el resultado de una solicitud de salida (`CLOSED` o `NO_ACTIVE_SESSION` según el Escenario 6 de `REQ-USR-003` / `REQ-USR-004`). | `MonitoringUseCaseService` |
| `DeliveryResult` | `Adaptador de Despacho de Notificaciones (NOTIF_ADAPTER)` | Indicar si la notificación fue registrada/enviada (`SAVED_AND_SENT`), si el proveedor externo falló (`DELIVERY_FAILED`, Escenario 7 de `REQ-USR-003`) o si no aplicó (`NOT_APPLICABLE`). | `NotificationDispatchPort`, `MonitoringUseCaseService`, `ObservationProcessingSummary` |
| `ObservationProcessingSummary` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Estructura de retorno de `processValidated()` que hace verificable el resultado del procesamiento de una observación: acción tomada, estado resultante de la sesión, contador de ausencias y resultado de notificación. Refina el retorno `void` original del puerto para trazabilidad y pruebas (ver Contrato de Interfaz, Entregable 2 §3). | `MonitoringUseCaseService`, `ProcessingAction`, `SessionStatus`, `DeliveryResult` |
| `ProcessingAction` | `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)` | Enumerar la acción ejecutada por `processValidated()`: `SESSION_RESET_DETECTED`, `MISS_INCREMENTED`, `ABSENCE_ALERT_TRIGGERED`, `READER_FAULT_RECORDED`, `NO_ACTIVE_SESSION_IGNORED`. | `ObservationProcessingSummary` |

### 3.4 Behavior of one key operation

Se especifica el comportamiento de `processValidated(outcome)` en `MonitoringUseCaseService`, que procesa cada observación de presencia entregada por la ingesta e incluye las rutas de excepción por fallo del lector (`REQ-USR-003` BR-04 / Escenario 5), violación de unicidad (`REQ-USR-003` BR-01 / Escenario 6) y falla del canal de notificaciones (Escenario 7 de `REQ-USR-003`):

```text
processValidated(outcome : ObservationOutcome) -> ObservationProcessingSummary:
  si outcome es ReaderFaultOutcome:
    sesionesNodo := sessions.findActiveByNodeId(outcome.nodeId)
    para cada s en sesionesNodo: s.recordReaderFault(outcome.observedAt); sessions.save(s)
    retornar Summary(READER_FAULT_RECORDED, READ_ERROR, s.consecutiveMisses, NOT_APPLICABLE)
  si outcome no es TagScanOutcome:
    retornar Summary(NO_ACTIVE_SESSION_IGNORED, null, 0, NOT_APPLICABLE)
  sesiones := sessions.findActiveByTagHash(outcome.tagHash)
  si sesiones.size > 1: lanzar IntegrityViolationException (REQ-USR-003 BR-01)  // ninguna sesión se modifica
  si sesiones está vacía: retornar Summary(NO_ACTIVE_SESSION_IGNORED, null, 0, NOT_APPLICABLE)  // tag sin sesión activa o ya finalizada (BR-03)
  sesión := sesiones[0]
  si outcome.isDetected() es verdadero:
    sesión.recordDetected(outcome.observedAt) // reinicia consecutiveMisses a 0, cierra incidente activo y pone IN_MONITORING
    sessions.save(sesión)
    retornar Summary(SESSION_RESET_DETECTED, IN_MONITORING, 0, NOT_APPLICABLE)
  debeAlertar := sesión.recordMiss(outcome.observedAt, missThreshold = 3)
  sessions.save(sesión) // persiste incremento y posible cambio a POSSIBLE_ABSENCE_DETECTED
  si debeAlertar es verdadero:
    resultadoEnvio := notifier.sendAbsenceAlert(sesión.sessionId, sesión.studentId)
    si resultadoEnvio == DELIVERY_FAILED: registrar fallo de entrega para reintento sin declarar notificación enviada
    retornar Summary(ABSENCE_ALERT_TRIGGERED, sesión.status, sesión.consecutiveMisses, resultadoEnvio)
  retornar Summary(MISS_INCREMENTED, sesión.status, sesión.consecutiveMisses, NOT_APPLICABLE)
```

---

## 4. Design Quality — Cohesion, Coupling, Information Hiding

| Question | Your answer, with evidence from your design |
|---|---|
| **Cohesion:** do the responsibilities inside each class or component belong together? | **Sí.** Cada componente y clase agrupa responsabilidades que cambian por la misma razón: `TelemetryIngestionService` solo valida esquema, deduplica `messageId` y clasifica el mensaje; `MonitoringSession` encapsula exclusivamente las reglas de conteo de ausencias y estados de custodia (`REQ-USR-003`); `BicycleParkingLot` encapsula la aritmética de cupos libres y el tope del 100% de capacidad (`REQ-USR-002`). Ninguna clase de negocio ejecuta comandos de cámara/RFID ni construye consultas de MongoDB o llamadas HTTP a proveedores externos. |
| **Coupling:** how far does a change in one element spread? Where are the strongest dependencies? | **El acoplamiento entre módulos se restringe a interfaces estrechas (puertos Lollipop del `draw.io`).** `TELEMETRY` se comunica con `MONITOR` y `PARKING` únicamente mediante `MonitoringObservationPort` y `ParkingOccupancyPort` pasando objetos `ObservationOutcome` inmutables; desconoce cómo se persisten las sesiones o cómo se envían las alertas. La dependencia más fuerte es el contrato del payload JSON (`NodeTelemetryPayload`) entre el `Agente de Adquisición de Borde` y `TELEMETRY`, el cual incluye `schemaVersion` para tolerar evoluciones controladas. |
| **Information hiding:** what did you keep private or internal, and why? | **Se ocultaron las estructuras de estado mutables y los datos sensibles de infraestructura y hardware:** (1) `consecutiveMisses`, la colección de `AbsenceIncident` y `currentOccupied` son atributos privados (`-`) modificables solo mediante métodos de dominio que validan las reglas `BR-01` a `BR-04`; (2) el código físico crudo del tag (`EPC`) y los cuadros de video nunca se exponen a las interfaces cliente: las imágenes se destruyen en el nodo (`ADR-0001`) y las etiquetas se manejan mediante `tagHash` y `temporaryTokenHash`; (3) los drivers de MongoDB, Redis, MapLibre y Push quedan ocultos detrás de `PERSIST_ADAPTER` y `NOTIF_ADAPTER`. |

**At least one real finding** (a problem you found in your own design) **and what you changed or would change:**
> En el primer boceto arquitectónico y de clases se mezclaban elementos físicos y de dominio en el mismo nivel (tratando a las bicicletas y al lector RFID como si fueran componentes internos del backend) y además el flujo de disponibilidad (`REQ-USR-002`) quedaba huérfano en el diseño detallado aunque en el diagrama `draw.io` el componente `TELEMETRY` alimentaba tanto a `MONITOR` como a `PARKING`. **Cambio aplicado:** (1) Se trazó con rigor el límite del sistema (`SYS`), dejando el hardware (`Cámara USB` y `Lector RFID UHF`) fuera del software y conectándolo al `Agente de Adquisición de Borde`; (2) se introdujo la jerarquía `ObservationOutcome` (`TagScanOutcome`, `OccupancyCountOutcome`, `ReaderFaultOutcome`) junto con `ParkingOccupancyPort` y `BicycleParkingLot`, logrando que un fallo del lector no cuente como ausencia de bicicleta (`REQ-USR-003` BR-04 / `RNF-PRD-003`) y que las observaciones de visión local actualicen los cupos libres (`REQ-USR-002`) sin acoplar el borde con las reglas internas de sesión.

---

## 5. Design Decisions & Decision Record

### Decision A — Architectural

| | |
|---|---|
| **Context** (requirement, constraint or problem that motivated it) | `REQ-USR-002` y `RNF-ORG-001` (Ley 1581 de 2012, `ADR-0001`) prohíben almacenar o transmitir video que permita identificar personas o rastrear rutinas en el campus, mientras que `REQ-USR-003` (`RNF-PRD-002`, `RNF-PRD-003`) exige lecturas periódicas cada 30 segundos diferenciando fallas técnicas de ausencias reales sobre una red universitaria con intermitencias (`ADR-0003`). |
| **Decision** | Adoptar una arquitectura híbrida **Borde–Nube (Edge–Cloud)**: el `Agente de Adquisición de Borde` en la Raspberry Pi procesa localmente los cuadros de la cámara (destruyéndolos de inmediato) y los escaneos RFID, publicando únicamente observaciones estructuradas y versionadas por MQTT (`QoS 1`) hacia el `Backend Central`, el cual centraliza la ingesta idempotente, las sesiones de monitoreo, el cálculo de cupos libres y las APIs para clientes web. |
| **Rationale** (why it is reasonable here) | Garantiza por diseño el cumplimiento legal de privacidad al impedir que las imágenes abandonen físicamente el nodo de parqueo, reduce drásticamente el ancho de banda requerido en la red del campus (enviando JSON ligeros en lugar de streaming de video) y mantiene las reglas de negocio de sesiones y alertas en un único punto central accesible para la `PWA Estudiante` y el `Panel Administrativo`. |
| **Trade-off accepted** | Si un nodo de borde pierde conexión con el `Broker MQTT`, la disponibilidad mostrada en el backend puede quedar temporalmente desactualizada hasta que se restablezca el enlace; además, el uso de `QoS 1` introduce entregas duplicadas que obligan al backend a mantener un registro de deduplicación por `messageId` en `TELEMETRY`. |

### Decision B — Detailed design

| | |
|---|---|
| **Context** | `REQ-USR-003` (BR-02, BR-03, BR-04; `RNF-PRD-002`, `RNF-PRD-003`) y `REQ-USR-004` exigen contar exclusivamente ausencias consecutivas ocurridas con el lector operativo, reiniciar el contador a cero ante una sola lectura válida, emitir una única alerta al llegar a 3 fallos por incidente activo y silenciar cualquier alerta tras la finalización voluntaria de la sesión. |
| **Decision** | Encapsular el contador `consecutiveMisses`, la transición de estados (`SessionStatus`) y la composición de incidentes (`AbsenceIncident`) como estado privado dentro del agregado `MonitoringSession`, haciendo que `TelemetryIngestionService` clasifique previamente el mensaje en `TagScanOutcome` o `ReaderFaultOutcome` antes de invocar a `MonitoringUseCaseService`. |
| **Rationale** | Evita que el servicio de aplicación o el adaptador MQTT manipulen contadores directamente con condicionales dispersos (previniendo condiciones de carrera y falsas alarmas cuando el lector falla) y asegura mediante `AbsenceIncident.alertDispatched` que no se envíen notificaciones repetidas mientras dure la misma ausencia (`RNF-PRD-003`). |
| **Trade-off accepted** | Requiere coordinar de forma consistente el reclamo del `messageId` (idempotencia en `TelemetryMessageRepository`) y el guardado del estado de `MonitoringSession` en `MongoDB`; si el proceso falla entre ambos pasos sin manejo transaccional o reintento compensatorio, una observación podría perderse. |

### ADR

**ADR file:** `docs/decisions/0008-edge-observations-cloud-monitoring.md` — records Decision A (junto con el soporte de `ADR-0001` para privacidad visual en el borde y `ADR-0003` para transporte MQTT con idempotencia). La decisión de diferir `REQ-USR-001` (validación de acceso en portería) se registra en `docs/decisions/0009-req-usr-001-fuera-de-alcance.md` y las convenciones de codificación en `docs/decisions/0010-convenciones-codificacion-y-estructura.md`.

---

## 6. Traceability

| Requirement ID | Use Case | Component(s) | Class(es) |
|---|---|---|---|
| **REQ-USR-002** (`HU-003`; BR-01, BR-02, BR-03; `RNF-ORG-001`, `RNF-PRD-002`, `RNF-PRD-004`; `ADR-0001`, `ADR-0002`, `ADR-0004`) | Consultar y sincronizar inmediatamente los cupos disponibles por biciparqueadero | `Interfaz Web de Estudiantes (PWA)`, `Panel Administrativo (ADMIN_UI)`, `Enrutador y Validador HTTP (API)`, `Agente de Adquisición de Borde (EDGE_AGENT)`, `Ingesta y Validación de Telemetría (TELEMETRY)`, `Administración de Parqueaderos y Nodos (PARKING)`, `Consultas de Mapa, Disponibilidad y Recomendaciones (MAP_QUERY)`, `Adaptadores de Persistencia y Estado (PERSIST_ADAPTER)` | `TelemetryIngestionService`, `NodeTelemetryPayload`, `OccupancyCountOutcome`, `ParkingOccupancyPort`, `ParkingAvailabilityService`, `BicycleParkingLot`, `BicycleParkingLotRepository`, `LotStatus` |
| **REQ-USR-003** y **REQ-USR-004** (`HU-002`; `REQ-USR-003` BR-01, BR-03; `RNF-ORG-002`) | Identificar biciusuario, registrar bicicleta/etiqueta, iniciar sesión con identificador temporal y finalizar monitoreo voluntariamente | `Interfaz Web de Estudiantes (PWA)`, `Enrutador y Validador HTTP (API)`, `Gestión de Usuarios (USERS)`, `Gestión de Bicicletas y Etiquetas (BIKES)`, `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)`, `Adaptadores de Persistencia y Estado (PERSIST_ADAPTER)`, `Adaptador de Despacho de Notificaciones (NOTIF_ADAPTER)` | `MonitoringUseCaseService`, `MonitoringSession`, `MonitoringSessionRepository`, `NotificationDispatchPort`, `SessionStatus`, `StopResult`, `DeliveryResult` |
| **REQ-USR-003** (`HU-002`; `REQ-USR-003` BR-04; `RNF-PRD-002`, `RNF-PRD-003`, `RNF-ORG-002`; `ADR-0003`) | Capturar lecturas periódicas de presencia en el parqueadero, deduplicar telemetría MQTT y aislar fallas técnicas del lector | `Agente de Adquisición de Borde (EDGE_AGENT)`, `Ingesta y Validación de Telemetría (TELEMETRY)`, `Adaptadores de Persistencia y Estado (PERSIST_ADAPTER)` | `NodeTelemetryPayload`, `TelemetryIngestionService`, `TelemetryMessageRepository`, `IngestionResult`, `ObservationOutcome`, `TagScanOutcome`, `ReaderFaultOutcome` |
| **REQ-USR-003** (`HU-002`; `REQ-USR-003` BR-02; `RNF-PRD-002`, `RNF-PRD-003`, `RNF-PRD-005`) | Contabilizar ausencias consecutivas con lector sano, reiniciar al detectar, emitir alerta única al tercer fallo y registrar fallos de entrega | `Ingesta y Validación de Telemetría (TELEMETRY)`, `Gestión de Sesiones y Alertas de Monitoreo (MONITOR)`, `Adaptador de Despacho de Notificaciones (NOTIF_ADAPTER)`, `Adaptadores de Persistencia y Estado (PERSIST_ADAPTER)` | `MonitoringObservationPort`, `MonitoringUseCaseService`, `MonitoringSession`, `AbsenceIncident`, `MonitoringSessionRepository`, `NotificationDispatchPort`, `SessionStatus`, `DeliveryResult`, `ObservationProcessingSummary`, `ProcessingAction` |
| **REQ-USR-005 & REQ-USR-008** (Alcance arquitectónico de gestión y conciliación de parqueaderos) | Administrar biciparqueaderos, capacidades máximas, asociación 1:1 con nodos y conciliación ante anomalías o errores de lectura | `Panel Administrativo (ADMIN_UI)`, `Enrutador y Validador HTTP (API)`, `Administración de Parqueaderos y Nodos (PARKING)`, `Adaptadores de Persistencia y Estado (PERSIST_ADAPTER)` | `ParkingAvailabilityService`, `BicycleParkingLot`, `BicycleParkingLotRepository`, `LotStatus` |
| **REQ-USR-006 & REQ-USR-007** (`ADR-0002`, `ADR-0007`) | Consultar mapa del campus, recomendar biciparqueadero con cupo ($>0$) y sugerir desvío cuando se llena | `Interfaz Web de Estudiantes (PWA)`, `Enrutador y Validador HTTP (API)`, `Consultas de Mapa, Disponibilidad y Recomendaciones (MAP_QUERY)`, `Adaptadores de Persistencia y Estado (PERSIST_ADAPTER)` | `BicycleParkingLot`, `BicycleParkingLotRepository` (las clases específicas de cálculo de ruta peatonal y horarios se detallarán en la siguiente iteración). |

---

## 7. Optional — AI-Assisted Design Reflection

> Durante la elaboración del diseño detallado, la asistencia de IA sugirió inicialmente que un único servicio de monitoreo procesara directamente el JSON crudo proveniente de MQTT y ejecutara tanto las consultas a la base de datos como el envío de alertas push. **El equipo modificó y rechazó parcialmente esa propuesta:** aceptamos modelar una jerarquía explícita `ObservationOutcome` (`TagScanOutcome`, `OccupancyCountOutcome`, `ReaderFaultOutcome`) porque resolvía limpiamente el requisito `REQ-USR-003` BR-04 / `RNF-PRD-003` (impedir que un fallo del lector incremente el contador de ausencias) y permitía alimentar también el cálculo de cupos libres de `REQ-USR-002`; sin embargo, rechazamos que el servicio de monitoreo dependiera del formato MQTT o del proveedor de notificaciones, introduciendo los puertos `MonitoringObservationPort`, `ParkingOccupancyPort` y `NotificationDispatchPort` en coherencia con las interfaces *Lollipop* definidas en nuestro diagrama `primerborradordiseño_v1v1.drawio`.

---

## 8. Consistency Checklist

- [x] Every component in the diagram appears in the responsibilities table, and the other way around.
- [x] Every class belongs to an identifiable component.
- [x] Components are named by responsibility, not technology.
- [x] Nothing inside the system boundary is something you do not control.
- [x] Provided and required capabilities match across components (what one requires, another provides).
- [x] Both decisions name a real cost or limitation, and at least one has an ADR.
- [x] The traceability table has no empty rows and no orphan components or classes.
- [x] Diagrams render correctly on GitHub (or the exported images are embedded).
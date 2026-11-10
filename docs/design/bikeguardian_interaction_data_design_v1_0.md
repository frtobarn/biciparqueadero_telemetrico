# BikeGuardian — Interaction & Data Design v1.0

| | |
|---|---|
| **Team** | G6IS (Team 6) |
| **Members** | Fabian Ricardo Tobar Numesqui (@frtobarn); Johan Mateo Velasquez Sarmiento (@mattsar); Juan David Miguez Alba (@D1010A1011); Juan Sebastian Bernal Jimenez (@sebas2404); Rosario Isabel Agudelo Murrillo (@Riam14) |
| **Status** | Ready for review |
| **Date** | 2026-10-25 |
| **Inputs** | `docs/design/01_Architectural_and_Detailed_Design.md`, Casos de Uso en `docs/requirements/` (`REQ-USR-003`, `REQ-USR-004` y `REQ-USR-002`), Matriz de Requerimientos de Usuario, Interaction & Contracts Design v0.1 (Class 13) |

---

## 1. Behavior — Selected Use Cases

Se seleccionan los **dos casos de uso principales** de **BikeGuardian** que ejercitan la colaboración entre los nodos de borde, el broker de mensajería, los componentes de negocio del backend, la persistencia y las interfaces web:
1. **Caso de Uso Capstone (`REQ-USR-003` y `REQ-USR-004`):** *Alerta temprana por retiro o ausencia no autorizada* (absorbiendo el inicio y cierre de custodia, dado que `REQ-USR-001` queda diferido — ver `ADR-0009`).
2. **Segundo Caso de Uso Principal (`REQ-USR-002`):** *Sincronizar y consultar en tiempo real los cupos disponibles por biciparqueadero*.

### 1.1 Alerta temprana por retiro o ausencia no autorizada — from requirement [REQ-USR-003 y REQ-USR-004]

```mermaid
sequenceDiagram
    actor Student as Estudiante / Biciusuario
    participant PWA as Interfaz Web de Estudiantes (PWA)
    participant API as Enrutador y Validador HTTP (API)
    participant EDGE as Agente de Adquisición de Borde (EDGE_AGENT)
    participant BROKER as Broker MQTT
    participant TELEMETRY as Ingesta y Validación de Telemetría (TELEMETRY)
    participant MONITOR as Gestión de Sesiones y Alertas (MONITOR)
    participant PERSIST as Adaptadores de Persistencia (PERSIST_ADAPTER)
    participant NOTIF as Adaptador de Despacho de Notificaciones (NOTIF_ADAPTER)

    Note over Student, PERSIST: Fase 1: Inicio de sesión de monitoreo (Flujo Principal pasos 1 a 4)
    Student->>PWA: solicitarInicioMonitoreo(studentId, bicycleId, tagHash)
    activate PWA
    PWA->>API: postStartMonitoring(studentId, bicycleId, tagHash)
    activate API
    API->>MONITOR: start(studentId, bicycleId, tagHash)
    activate MONITOR
    MONITOR->>PERSIST: findActiveByTagHash(tagHash)
    activate PERSIST
    alt Sin sesión activa previa para ese tagHash (REQ-USR-003 BR-01)
        PERSIST-->>MONITOR: emptyList
    else Alternativa A3: Ya existe una sesión activa para ese tagHash (REQ-USR-003 BR-01, Escenario 6)
        PERSIST-->>MONITOR: activeSessionList
    end
    deactivate PERSIST

    alt Sin sesión activa previa para ese tagHash (REQ-USR-003 BR-01)
        MONITOR->>PERSIST: save(newMonitoringSession)
        activate PERSIST
        PERSIST-->>MONITOR: sessionSaved
        deactivate PERSIST
        MONITOR->>NOTIF: sendSessionConfirmation(sessionId, studentId, IN_MONITORING)
        activate NOTIF
        NOTIF-->>MONITOR: SAVED_AND_SENT
        deactivate NOTIF
        MONITOR-->>API: MonitoringSession(sessionId, temporaryTokenHash, IN_MONITORING)
        API-->>PWA: 201 Created (sessionView)
        PWA-->>Student: Confirmación «En monitoreo» + identificador temporal
    else Alternativa A3: Ya existe una sesión activa para ese tagHash (REQ-USR-003 BR-01, Escenario 6)
        MONITOR-->>API: DuplicateActiveSessionError
        API-->>PWA: 409 Conflict (sesión ya activa)
        PWA-->>Student: Informa que la bicicleta ya tiene una sesión activa
    end
    deactivate MONITOR
    deactivate API
    deactivate PWA

    Note over EDGE, NOTIF: Fase 2: Verificación periódica de presencia desde el borde (Pasos 5 a 7)
    EDGE->>BROKER: publishTelemetry(NodeTelemetryPayload)
    activate EDGE
    activate BROKER
    deactivate EDGE
    BROKER->>TELEMETRY: deliverEvent(NodeTelemetryPayload)
    activate TELEMETRY
    TELEMETRY->>PERSIST: claim(messageId, receivedAt)
    activate PERSIST
    alt Mensaje nuevo (ACCEPTED)
        PERSIST-->>TELEMETRY: true
    else Mensaje MQTT duplicado por QoS 1 (DUPLICATE)
        PERSIST-->>TELEMETRY: false
    end
    deactivate PERSIST

    alt Mensaje nuevo (ACCEPTED)
        alt Lector RFID operativo (readerHealthy == true)
            TELEMETRY->>MONITOR: processValidated(TagScanOutcome(messageId, nodeId, tagHash, detected, observedAt))
            activate MONITOR
            MONITOR->>PERSIST: findActiveByTagHash(tagHash)
            activate PERSIST
            PERSIST-->>MONITOR: [activeSession]
            deactivate PERSIST
            alt Alternativa A1: Bicicleta detectada (detected == true)
                MONITOR->>MONITOR: recordDetected(observedAt) [consecutiveMisses = 0]
                MONITOR->>PERSIST: save(activeSession)
                activate PERSIST
                PERSIST-->>MONITOR: sessionUpdated
                deactivate PERSIST
                MONITOR-->>TELEMETRY: ObservationProcessingSummary(SESSION_RESET_DETECTED, IN_MONITORING, 0, NOT_APPLICABLE)
            else Bicicleta NO detectada (detected == false)
                MONITOR->>MONITOR: recordMiss(observedAt, threshold = 3)
                MONITOR->>PERSIST: save(activeSession)
                activate PERSIST
                PERSIST-->>MONITOR: sessionUpdated
                deactivate PERSIST
                opt Se alcanzaron 3 fallos consecutivos y el incidente no ha sido alertado (REQ-USR-003 BR-02, RNF-PRD-003)
                    MONITOR->>NOTIF: sendAbsenceAlert(sessionId, studentId)
                    activate NOTIF
                    alt Canal de notificaciones disponible
                        NOTIF-->>MONITOR: SAVED_AND_SENT
                    else Excepción E2: Servicio de notificaciones no responde (REQ-USR-003 Escenario 7)
                        NOTIF-->>MONITOR: DELIVERY_FAILED (registra fallo sin declarar entrega)
                    end
                    deactivate NOTIF
                end
                MONITOR-->>TELEMETRY: ObservationProcessingSummary(actionTaken, status, consecutiveMisses, notificationResult)
            end
            deactivate MONITOR
        else Excepción E1: Falla técnica del lector (readerHealthy == false, REQ-USR-003 BR-04)
            TELEMETRY->>MONITOR: processValidated(ReaderFaultOutcome(messageId, nodeId, errorCode, observedAt))
            activate MONITOR
            MONITOR->>PERSIST: findActiveByNodeId(nodeId)
            activate PERSIST
            PERSIST-->>MONITOR: activeSessionsInNode
            deactivate PERSIST
            MONITOR->>MONITOR: recordReaderFault(observedAt) [status = READ_ERROR, sin sumar fallo]
            MONITOR->>PERSIST: save(activeSession)
            activate PERSIST
            PERSIST-->>MONITOR: sessionUpdated
            deactivate PERSIST
            MONITOR-->>TELEMETRY: ObservationProcessingSummary(READER_FAULT_RECORDED, READ_ERROR, consecutiveMisses, NOT_APPLICABLE)
            deactivate MONITOR
        end
        TELEMETRY-->>BROKER: ackProcessed(ACCEPTED)
    else Mensaje MQTT duplicado por QoS 1 (DUPLICATE)
        TELEMETRY-->>BROKER: ackDuplicateIgnored(DUPLICATE)
    end
    deactivate TELEMETRY
    deactivate BROKER

    Note over Student, PERSIST: Fase 3: Finalización voluntaria al retirar la bicicleta (Pasos 8 y 9)
    Student->>PWA: solicitarFinalizarMonitoreo(sessionId)
    activate PWA
    PWA->>API: postStopMonitoring(studentId, sessionId)
    activate API
    API->>MONITOR: stop(studentId, sessionId)
    activate MONITOR
    MONITOR->>PERSIST: findByIdAndStudent(sessionId, studentId)
    activate PERSIST
    alt Existe sesión activa válida (Escenario 5)
        PERSIST-->>MONITOR: activeSession
    else Alternativa A2: Solicitud de finalización sin sesión activa (Escenario 7)
        PERSIST-->>MONITOR: nullOrFinishedSession
    end
    deactivate PERSIST

    alt Existe sesión activa válida (Escenario 5)
        MONITOR->>MONITOR: close(now) [status = MONITORING_FINISHED, BR-03]
        MONITOR->>PERSIST: save(closedSession)
        activate PERSIST
        PERSIST-->>MONITOR: sessionClosed
        deactivate PERSIST
        MONITOR->>NOTIF: sendSessionConfirmation(sessionId, studentId, MONITORING_FINISHED)
        activate NOTIF
        NOTIF-->>MONITOR: SAVED_AND_SENT
        deactivate NOTIF
        MONITOR-->>API: StopResult.CLOSED
        API-->>PWA: 200 OK (MONITORING_FINISHED)
        PWA-->>Student: Confirmación «Monitoreo finalizado» y alertas desactivadas
    else Alternativa A2: Solicitud de finalización sin sesión activa (Escenario 7)
        MONITOR-->>API: StopResult.NO_ACTIVE_SESSION
        API-->>PWA: 404 Not Found (sin sesión activa)
        PWA-->>Student: Informa que no existe una sesión activa para finalizar
    end
    deactivate MONITOR
    deactivate API
    deactivate PWA
```

| Use Case step or flow | Message(s) in the diagram | Information exchanged | Operation defined in (Deliverable 1) |
|---|---|---|---|
| **Main flow, steps 1–4** (Registro e inicio de sesión de monitoreo) | `postStartMonitoring(...)` $\rightarrow$ `start(...)` $\rightarrow$ `findActiveByTagHash(...)` $\rightarrow$ `save(...)` $\rightarrow$ `sendSessionConfirmation(...)` | `studentId`, `bicycleId`, `tagHash` $\rightarrow$ retorna `MonitoringSession` con `sessionId`, `temporaryTokenHash` y estado `IN_MONITORING`. | `MonitoringUseCaseService.start(studentId, bicycleId, tagHash)`, `MonitoringSessionRepository.findActiveByTagHash()`, `MonitoringSessionRepository.save()`, `NotificationDispatchPort.sendSessionConfirmation()` |
| **Alternative flow A3** (Intento de duplicar sesión activa, `REQ-USR-003` BR-01) | `findActiveByTagHash(tagHash)` retorna sesión existente $\rightarrow$ `DuplicateActiveSessionError` | `tagHash` con sesión ya vigente $\rightarrow$ rechazo sin crear ni alterar sesiones. | `MonitoringSessionRepository.findActiveByTagHash()`, `MonitoringUseCaseService.start()` |
| **Main flow, steps 5–7** (Verificación periódica y alerta al 3er fallo consecutivo) | `publishTelemetry(...)` $\rightarrow$ `deliverEvent(...)` $\rightarrow$ `claim(...)` $\rightarrow$ `processValidated(TagScanOutcome)` $\rightarrow$ `recordMiss(...)` $\rightarrow$ `sendAbsenceAlert(...)` | `NodeTelemetryPayload` $\rightarrow$ `TagScanOutcome(messageId, nodeId, tagHash, detected=false, observedAt)` $\rightarrow$ al 3er fallo crea `AbsenceIncident`, despacha alerta y retorna `ObservationProcessingSummary`. | `TelemetryIngestionService.accept()`, `TelemetryMessageRepository.claim()`, `MonitoringObservationPort.processValidated()`, `MonitoringSession.recordMiss()`, `NotificationDispatchPort.sendAbsenceAlert()` |
| **Alternative flow A1** (Detección normal o reaparición antes del 3er fallo, `REQ-USR-003` Escenario 2) | `processValidated(TagScanOutcome)` con `detected = true` $\rightarrow$ `recordDetected(observedAt)` $\rightarrow$ `save(activeSession)` | `TagScanOutcome(detected=true)` $\rightarrow$ reinicia `consecutiveMisses = 0`, cierra incidente abierto y retorna `ObservationProcessingSummary(SESSION_RESET_DETECTED, IN_MONITORING, 0, NOT_APPLICABLE)`. | `MonitoringObservationPort.processValidated()`, `MonitoringSession.recordDetected()`, `MonitoringSessionRepository.save()` |
| **Exception E1** (Falla técnica del lector RFID, `REQ-USR-003` BR-04 / Escenario 5) | `processValidated(ReaderFaultOutcome)` $\rightarrow$ `findActiveByNodeId(nodeId)` $\rightarrow$ `recordReaderFault(observedAt)` | `ReaderFaultOutcome(messageId, nodeId, errorCode, observedAt)` $\rightarrow$ cambia estado a `READ_ERROR` sin incrementar `consecutiveMisses` y retorna `ObservationProcessingSummary(READER_FAULT_RECORDED, ...)`. | `TelemetryIngestionService.accept()`, `MonitoringObservationPort.processValidated()`, `MonitoringSessionRepository.findActiveByNodeId()`, `MonitoringSession.recordReaderFault()` |
| **Exception E2** (Fallo del proveedor de notificaciones, `REQ-USR-003` Escenario 7) | `sendAbsenceAlert(sessionId, studentId)` retorna `DELIVERY_FAILED` | `(sessionId, studentId)` $\rightarrow$ `DeliveryResult.DELIVERY_FAILED` (la alerta queda registrada en el incidente pero no se declara entregada). | `NotificationDispatchPort.sendAbsenceAlert()` |
| **Main flow, steps 8–9 & Alternative A2** (Finalización voluntaria con o sin sesión activa) | `postStopMonitoring(...)` $\rightarrow$ `stop(studentId, sessionId)` $\rightarrow$ `findByIdAndStudent(...)` $\rightarrow$ `close(now)` | `(studentId, sessionId)` $\rightarrow$ retorna `StopResult.CLOSED` (estado `MONITORING_FINISHED`) o `StopResult.NO_ACTIVE_SESSION`. | `MonitoringUseCaseService.stop()`, `MonitoringSession.close()`, `MonitoringSessionRepository.findByIdAndStudent()` |

---

### 1.2 Sincronizar y consultar en tiempo real los cupos disponibles por biciparqueadero — from requirement [REQ-USR-002]

```mermaid
sequenceDiagram
    actor Student as Estudiante / Biciusuario
    participant PWA as Interfaz Web de Estudiantes (PWA)
    participant API as Enrutador y Validador HTTP (API)
    participant MAP as Consultas de Mapa y Disponibilidad (MAP_QUERY)
    participant PARKING as Administración de Parqueaderos y Nodos (PARKING)
    participant TELEMETRY as Ingesta y Validación de Telemetría (TELEMETRY)
    participant BROKER as Broker MQTT
    participant EDGE as Agente de Adquisición de Borde (EDGE_AGENT)
    participant PERSIST as Adaptadores de Persistencia (PERSIST_ADAPTER)

    Note over EDGE, PERSIST: Parte A: Sincronización de cupos desde visión local en el borde (Pasos 1 a 5 de REQ-USR-002)
    EDGE->>BROKER: publishTelemetry(NodeTelemetryPayload[occupiedCount, cameraHealthy])
    activate EDGE
    activate BROKER
    deactivate EDGE
    BROKER->>TELEMETRY: deliverEvent(NodeTelemetryPayload)
    activate TELEMETRY
    TELEMETRY->>PERSIST: claim(messageId, receivedAt)
    activate PERSIST
    alt Mensaje nuevo y esquema válido (ACCEPTED)
        PERSIST-->>TELEMETRY: true
    else Excepción E2: Mensaje MQTT duplicado (DUPLICATE)
        PERSIST-->>TELEMETRY: false
    end
    deactivate PERSIST

    alt Mensaje nuevo y esquema válido (ACCEPTED)
        alt Cámara y nodo operativos (cameraHealthy == true)
            TELEMETRY->>PARKING: updateFromObservation(OccupancyCountOutcome(messageId, nodeId, occupiedCount, observedAt))
            activate PARKING
            PARKING->>PERSIST: findByNodeId(nodeId)
            activate PERSIST
            PERSIST-->>PARKING: BicycleParkingLot(lotId, maxCapacity, currentOccupied)
            deactivate PERSIST
            PARKING->>PARKING: applyOccupancy(occupiedCount, observedAt)
            alt Alternativa A1: Ocupación alcanza o supera capacidad máxima (occupiedCount >= maxCapacity, BR-02)
                PARKING->>PARKING: fijar availableSpots = 0 y availabilityStatus = FULL
            else Flujo Normal: Quedan cupos libres (occupiedCount < maxCapacity, BR-01)
                PARKING->>PARKING: fijar availableSpots = maxCapacity - occupiedCount y availabilityStatus = AVAILABLE
            end
            PARKING->>PERSIST: save(updatedBicycleParkingLot)
            activate PERSIST
            PERSIST-->>PARKING: lotSaved
            deactivate PERSIST
            PARKING-->>TELEMETRY: availabilitySynchronized
            deactivate PARKING
        else Excepción E1: Fallo de cámara o nodo en el borde (cameraHealthy == false)
            TELEMETRY->>PARKING: updateFromObservation(ReaderFaultOutcome(messageId, nodeId, errorCode, observedAt))
            activate PARKING
            PARKING->>PERSIST: findByNodeId(nodeId)
            activate PERSIST
            PERSIST-->>PARKING: BicycleParkingLot
            deactivate PERSIST
            PARKING->>PARKING: markNodeFault(observedAt) [availabilityStatus = READ_ERROR]
            PARKING->>PERSIST: save(updatedBicycleParkingLot)
            activate PERSIST
            PERSIST-->>PARKING: faultSaved
            deactivate PERSIST
            PARKING-->>TELEMETRY: nodeFaultRecorded
            deactivate PARKING
        end
        TELEMETRY-->>BROKER: ackProcessed(ACCEPTED)
    else Excepción E2: Mensaje MQTT duplicado (DUPLICATE)
        TELEMETRY-->>BROKER: ackDuplicateIgnored(DUPLICATE)
    end
    deactivate TELEMETRY
    deactivate BROKER

    Note over Student, PERSIST: Parte B: Consulta de cupos disponibles en tiempo real por el biciusuario (Pasos 6 y 7 de REQ-USR-002)
    Student->>PWA: abrirMapaDisponibilidadCampus()
    activate PWA
    PWA->>API: getParkingLotsAvailability()
    activate API
    API->>MAP: listCampusAvailability()
    activate MAP
    MAP->>PERSIST: findAllActiveLots()
    activate PERSIST
    PERSIST-->>MAP: List<BicycleParkingLot>
    deactivate PERSIST
    MAP-->>API: AvailabilityMapView(lots, availableSpots, availabilityStatus, lastUpdatedAt)
    deactivate MAP
    API-->>PWA: 200 OK (AvailabilityMapView JSON)
    deactivate API
    PWA-->>Student: Renderiza cupos exactos («Disponibles: X» o «Lleno 100%» o «Error de lectura»)
    deactivate PWA
```

| Use Case step or flow | Message(s) in the diagram | Information exchanged | Operation defined in (Deliverable 1) |
|---|---|---|---|
| **Main flow, steps 1–5** (Inferencia local en nodo, ingesta y recálculo de cupos disponibles) | `publishTelemetry(...)` $\rightarrow$ `deliverEvent(...)` $\rightarrow$ `claim(...)` $\rightarrow$ `updateFromObservation(OccupancyCountOutcome)` $\rightarrow$ `findByNodeId(...)` $\rightarrow$ `applyOccupancy(...)` $\rightarrow$ `save(...)` | `NodeTelemetryPayload` $\rightarrow$ `OccupancyCountOutcome(messageId, nodeId, occupiedCount, observedAt)` $\rightarrow$ actualiza `currentOccupied`, `availabilityStatus = AVAILABLE` y `lastUpdatedAt`. | `TelemetryIngestionService.accept()`, `TelemetryMessageRepository.claim()`, `ParkingOccupancyPort.updateFromObservation()`, `ParkingAvailabilityService.updateFromObservation()`, `BicycleParkingLot.applyOccupancy()`, `BicycleParkingLotRepository.save()` |
| **Alternative flow A1** (Biciparqueadero alcanza el 100% de capacidad, `BR-02`) | `applyOccupancy(occupiedCount, observedAt)` con `occupiedCount >= maxCapacity` | `occupiedCount` $\ge$ `maxCapacity` $\rightarrow$ acota `getAvailableSpots() = 0` y cambia estado a `LotStatus.FULL`. | `BicycleParkingLot.applyOccupancy()`, `BicycleParkingLot.getAvailableSpots()`, `BicycleParkingLot.isFull()` |
| **Exception E1** (Fallo de cámara o sensor en el nodo de borde) | `updateFromObservation(ReaderFaultOutcome)` $\rightarrow$ `markNodeFault(observedAt)` $\rightarrow$ `save(...)` | `ReaderFaultOutcome(messageId, nodeId, errorCode, observedAt)` $\rightarrow$ marca el biciparqueadero en `LotStatus.READ_ERROR` conservando la última marca temporal válida. | `ParkingOccupancyPort.updateFromObservation()`, `BicycleParkingLot.markNodeFault()`, `BicycleParkingLotRepository.save()` |
| **Exception E2** (Mensaje MQTT duplicado por reentrega `QoS 1`) | `claim(messageId, receivedAt)` retorna `false` $\rightarrow$ `ackDuplicateIgnored(DUPLICATE)` | `messageId` ya procesado $\rightarrow$ `IngestionResult.DUPLICATE` sin modificar el conteo del parqueadero. | `TelemetryMessageRepository.claim()`, `TelemetryIngestionService.accept()` |
| **Main flow, steps 6–7** (Consulta de disponibilidad por el estudiante en mapa/listado) | `getParkingLotsAvailability()` $\rightarrow$ `listCampusAvailability()` $\rightarrow$ `findAllActiveLots()` | Solicitud de consulta $\rightarrow$ lista de `BicycleParkingLot` con `lotId`, `name`, `maxCapacity`, `availableSpots`, `availabilityStatus` y `lastUpdatedAt`. | `Enrutador y Validador HTTP (API)`, `Consultas de Mapa, Disponibilidad y Recomendaciones (MAP_QUERY)`, `BicycleParkingLotRepository` |

---

## 2. Data Design

### 2.1 Principal information the system needs

| Information | Needed by (use cases) | Persisted? | Why (or why not) |
|---|---|---|---|
| **Sesiones de monitoreo e historial de incidentes de ausencia** (`MonitoringSession` + `AbsenceIncident`) | Alertar ausencia (`REQ-USR-003`), Finalizar monitoreo (`REQ-USR-004`) | **Yes** | Debe sobrevivir a reinicios del backend, garantizar que una etiqueta solo tenga una sesión activa (`REQ-USR-003` BR-01), llevar la cuenta exacta de ausencias consecutivas (`REQ-USR-003` BR-02) y recordar si un incidente ya generó alerta para no duplicarla (`RNF-PRD-003`). |
| **Catálogo de biciparqueaderos, capacidad máxima, vínculo 1:1 con nodo y ocupación vigente** (`BicycleParkingLot`) | Sincronizar y consultar cupos (`REQ-USR-002`), Conciliar anomalías (`REQ-USR-005`), Administrar parqueaderos (`REQ-USR-008`) | **Yes** | Es la fuente de verdad (`ADR-0004`) que consultan la `PWA` y el `Panel Administrativo` para conocer la capacidad total, la ocupación actual (`currentOccupied`), el estado (`AVAILABLE`, `FULL`, `READ_ERROR`) y la marca de tiempo `lastUpdatedAt`. |
| **Registro de mensajes de telemetría reclamados** (`ProcessedTelemetryMessage`) | Ambos casos de uso (`REQ-USR-002` y `REQ-USR-003`) | **Yes** (con expiración TTL) | Como MQTT opera en `QoS 1` (*at-least-once*, `ADR-0003`), persistir el `messageId` reclamado impide que un mensaje reenviado incremente dos veces el contador de fallos de una bicicleta o procese dos veces un mismo reporte. |
| **Cuentas de usuarios y registro de bicicletas con hash de etiqueta** (`UserAccount`, `RegisteredBicycle`) | Iniciar y detener monitoreo (`REQ-USR-003`), Administrar parqueaderos (`REQ-USR-008`) | **Yes** | Se requiere verificar la identidad del estudiante (`REQ-USR-003`), validar qué bicicleta/etiqueta (`tagHash`) le pertenece (`REQ-USR-003` BR-01) y autorizar operaciones administrativas sin almacenar el código físico `EPC` en texto plano (`RNF-ORG-001`, `RNF-ORG-002`). |
| **Cuadros de video e imágenes capturadas por las cámaras en los biciparqueaderos** | Sincronizar cupos disponibles (`REQ-USR-002`) | **No** | **Por restricción legal y arquitectónica (`ADR-0001`, Ley 1581 de 2012, `RNF-ORG-001`):** almacenar o transmitir imágenes vulneraría la privacidad de los estudiantes. El nodo de borde calcula `occupiedCount` en memoria volátil y destruye el cuadro inmediatamente. |
| **Código físico crudo (`EPC`) de la etiqueta RFID y llave temporal en texto plano** | Alertar ausencia (`REQ-USR-003`) | **No** | **Por seguridad y privacidad (`RNF-ORG-001`, `RNF-ORG-002`):** solo se persisten representaciones derivadas (`tagHash` y `temporaryTokenHash`) para evitar clonación de etiquetas o suplantación de cierre de sesión ante una brecha de base de datos. |
| **Geometrías de calles, teselas vectoriales y capas base del mapa del campus** | Consultar disponibilidad en mapa (`REQ-USR-002`, `REQ-USR-006`) | **No** | Son datos que pertenecen al `Proveedor de Mapas (MapLibre / API)` externo. Persistirlos duplicaría infraestructura innecesariamente; el sistema solo guarda las coordenadas `(lat, lng)` puntuales de cada biciparqueadero. |
| **Cantidad de cupos libres (`availableSpots`)** | Consultar disponibilidad (`REQ-USR-002`) | **No** (calculado al vuelo) | Es un valor determinista derivado en memoria por `BicycleParkingLot.getAvailableSpots()` mediante la regla $\max(0, \text{maxCapacity} - \text{currentOccupied})$. Persistirlo como columna separada introduciría riesgo de inconsistencia frente a `maxCapacity` y `currentOccupied`. |

### 2.2 Data model

**Justificación de la representación elegida (Estructura Porque / Elegimos / Aceptando):**
> **Porque** la arquitectura definida en el Entregable 1 (`ADR-0004`) establece a **MongoDB** como única fuente de verdad y las entidades centrales del dominio (`MonitoringSession` junto con sus `AbsenceIncident` en relación de composición `*--`, y `BicycleParkingLot` con su configuración de nodo 1:1) se leen y actualizan como agregados completos en cada evento de telemetría, **elegimos** un **Modelo Orientado a Documentos (Option B)** complementado con un diagrama de estructura de entidades para visualizar cardinalidades e identificadores, **aceptando** el compromiso (*trade-off*) de que la integridad referencial entre colecciones (`studentId`, `tagHash`, `nodeId`) y las invariantes de negocio deben reforzarse mediante índices únicos parciales y validaciones explícitas en los servicios de dominio.

**Diagrama de Estructura y Relaciones entre Colecciones Documentales:**

```mermaid
erDiagram
    USER_ACCOUNT ||--o{ REGISTERED_BICYCLE : "posee (studentId)"
    USER_ACCOUNT ||--o{ MONITORING_SESSION : "inicia (studentId)"
    REGISTERED_BICYCLE ||--o{ MONITORING_SESSION : "se supervisa en (tagHash)"
    MONITORING_SESSION ||--o{ ABSENCE_INCIDENT : "embebe (1..* composición)"
    BICYCLE_PARKING_LOT ||--|| EDGE_NODE_BINDING : "embebe asociación 1:1 (assignedNodeId)"
    BICYCLE_PARKING_LOT ||--o{ PROCESSED_TELEMETRY_MESSAGE : "origina por nodo (nodeId)"

    USER_ACCOUNT {
        string userId PK
        string institutionalEmail UK
        string role "STUDENT | ADMIN_STAFF"
        string pushSubscriptionToken
    }

    REGISTERED_BICYCLE {
        string bicycleId PK
        string ownerStudentId FK
        string tagHash UK "SHA-256 del tag RFID"
        string status "ACTIVE | INACTIVE"
    }

    MONITORING_SESSION {
        string sessionId PK
        string temporaryTokenHash UK
        string studentId FK
        string bicycleId FK
        string tagHash "Indexado único parcial si status != MONITORING_FINISHED"
        string nodeId FK
        string status "IN_MONITORING | POSSIBLE_ABSENCE_DETECTED | READ_ERROR | MONITORING_FINISHED"
        int consecutiveMisses "Invariante: >= 0"
        datetime startedAt
        datetime lastObservedAt
        datetime closedAt "Nullable"
    }

    ABSENCE_INCIDENT {
        string incidentId PK "Embebido en MONITORING_SESSION"
        datetime openedAt
        datetime closedAt "Nullable"
        boolean alertDispatched
        string deliveryResult "SAVED_AND_SENT | DELIVERY_FAILED"
    }

    BICYCLE_PARKING_LOT {
        string lotId PK
        string name UK
        string assignedNodeId UK "Relación 1:1 con nodo de borde"
        int maxCapacity "Invariante: > 0"
        int currentOccupied "Invariante: >= 0"
        string availabilityStatus "AVAILABLE | FULL | READ_ERROR | DISABLED"
        datetime lastUpdatedAt
    }

    PROCESSED_TELEMETRY_MESSAGE {
        string messageId PK "Clave de idempotencia MQTT"
        string nodeId FK
        int schemaVersion
        datetime observedAt
        datetime claimedAt "TTL Index: expira a las 24h"
    }
```

**Especificación de Colecciones Orientadas a Documentos (Option B — MongoDB):**

```json
{
  "monitoring_sessions": {
    "_id": "ses_01J8X9K2M4",
    "temporaryTokenHash": "sha256_9f86d081884c7d659a2feaa0c55ad015",
    "studentId": "usr_stu_100234",
    "bicycleId": "bik_9081",
    "tagHash": "sha256_tag_4a7d1ed414474e4033ac29ccb8653d9b",
    "nodeId": "node_ing_401",
    "status": "POSSIBLE_ABSENCE_DETECTED",
    "consecutiveMisses": 3,
    "startedAt": "2026-10-25T07:00:00Z",
    "lastObservedAt": "2026-10-25T08:15:30Z",
    "closedAt": null,
    "incidents": [
      {
        "incidentId": "inc_01J8XA99P0",
        "openedAt": "2026-10-25T08:15:30Z",
        "closedAt": null,
        "alertDispatched": true,
        "deliveryResult": "SAVED_AND_SENT"
      }
    ]
  },
  "bicycle_parking_lots": {
    "_id": "lot_401_ingenieria",
    "name": "Biciparqueadero Edificio 401 - Ingeniería",
    "assignedNodeId": "node_ing_401",
    "location": {
      "buildingCode": "401",
      "latitude": 4.63712,
      "longitude": -74.08285
    },
    "maxCapacity": 50,
    "currentOccupied": 38,
    "availabilityStatus": "AVAILABLE",
    "lastUpdatedAt": "2026-10-25T08:15:30Z"
  },
  "processed_telemetry_messages": {
    "_id": "msg_node_ing_401_1729844130000",
    "nodeId": "node_ing_401",
    "schemaVersion": 1,
    "observedAt": "2026-10-25T08:15:30Z",
    "claimedAt": "2026-10-25T08:15:31Z"
  },
  "registered_bicycles": {
    "_id": "bik_9081",
    "ownerStudentId": "usr_stu_100234",
    "tagHash": "sha256_tag_4a7d1ed414474e4033ac29ccb8653d9b",
    "status": "ACTIVE"
  },
  "user_accounts": {
    "_id": "usr_stu_100234",
    "institutionalEmail": "estudiante@unal.edu.co",
    "role": "STUDENT",
    "pushSubscriptionToken": "push_sub_token_encrypted"
  }
}
```

| Entity / document type | Meaning in the system | Identifier | Constraints (required, unique, allowed values) |
|---|---|---|---|
| `monitoring_sessions` (`MonitoringSession` + `AbsenceIncident` embebido) | Representa una sesión de custodia de una bicicleta en un biciparqueadero y contiene por composición el arreglo `incidents` de ausencias detectadas. | `_id` (`sessionId` : `String`) | `studentId`, `bicycleId`, `tagHash`, `status` y `consecutiveMisses` obligatorios. **Índice único parcial** sobre `tagHash` cuando `status IN ('IN_MONITORING', 'POSSIBLE_ABSENCE_DETECTED', 'READ_ERROR')` (`REQ-USR-003` BR-01). `consecutiveMisses >= 0`. `temporaryTokenHash` único. |
| `bicycle_parking_lots` (`BicycleParkingLot`) | Representa un biciparqueadero físico del campus, su capacidad máxima, su ocupación vigente y su nodo de borde asignado 1:1. | `_id` (`lotId` : `String`) | `name` único y obligatorio; `assignedNodeId` único y obligatorio (relación 1:1); `maxCapacity > 0`; `currentOccupied >= 0`; `availabilityStatus` $\in$ `{AVAILABLE, FULL, READ_ERROR, DISABLED}`. |
| `processed_telemetry_messages` | Registro de control de idempotencia de los mensajes MQTT procesados por el componente de ingesta. | `_id` (`messageId` : `String`) | `_id` único primario (operación atómica `claim`); `nodeId` y `claimedAt` obligatorios; índice TTL de expiración automática a las 24 horas para acotar el tamaño de la colección. |
| `registered_bicycles` (`RegisteredBicycle`) | Vincula la bicicleta de un estudiante con el hash criptográfico de su etiqueta RFID instalada. | `_id` (`bicycleId` : `String`) | `ownerStudentId` obligatorio; `tagHash` único y obligatorio (`SHA-256`); `status` $\in$ `{ACTIVE, INACTIVE}`. |
| `user_accounts` (`UserAccount`) | Perfil mínimo autenticado del estudiante biciusuario o miembro del personal administrativo. | `_id` (`userId` : `String`) | `institutionalEmail` único y obligatorio; `role` $\in$ `{STUDENT, ADMIN_STAFF}`. Sin almacenamiento de rutinas de movimiento identificables (`RNF-ORG-001`). |

### 2.3 Data Ownership

Siguiendo el principio de que **compartir información no significa compartir su propiedad** y ningún componente lee o escribe directamente los datos de otro sin pasar por el componente propietario, se define el mapa de propiedad autoritativa:

| Information | Authoritative owner (component responsible for maintaining it) | Consumed by (uses it without owning it) | Access through |
|---|---|---|---|
| **Estado de sesión de monitoreo, `consecutiveMisses` e incidentes `AbsenceIncident`** (`monitoring_sessions`) | **Gestión de Sesiones y Alertas de Monitoreo (`MONITOR`)** | `Interfaz Web de Estudiantes (PWA)` (para mostrar el estado actual al estudiante); `Ingesta y Validación de Telemetría (TELEMETRY)` (dispara actualizaciones sin leer la base de datos). | Operaciones `start()`, `stop()`, consulta de sesión en `MonitoringUseCaseService` y puerto `MonitoringObservationPort.processValidated()`. |
| **Capacidad máxima, ocupación actual (`currentOccupied`), relación 1:1 con nodo y estado del parqueadero** (`bicycle_parking_lots`) | **Administración de Parqueaderos y Nodos (`PARKING`)** | `Consultas de Mapa, Disponibilidad y Recomendaciones (MAP_QUERY)`, `Interfaz Web de Estudiantes (PWA)`, `Panel Administrativo (ADMIN_UI)`. | Puerto `ParkingOccupancyPort.updateFromObservation()`, `ParkingAvailabilityService.reconcileCapacity()` y consultas de lectura provistas a `MAP_QUERY`. |
| **Registro de `messageId` reclamados para deduplicación MQTT** (`processed_telemetry_messages`) | **Ingesta y Validación de Telemetría (`TELEMETRY`)** | Ningún otro componente (es estado interno de control de idempotencia de `TELEMETRY`). | Interfaz exclusiva `TelemetryMessageRepository.claim(messageId, receivedAt)`. |
| **Asociación Bicicleta–Etiqueta (`tagHash`)** (`registered_bicycles`) | **Gestión de Bicicletas y Etiquetas (`BIKES`)** | `Gestión de Sesiones y Alertas de Monitoreo (`MONITOR`)` (al validar la pertenencia de la bicicleta antes de iniciar sesión). | Consultas de validación al componente `BIKES` a través del `Enrutador y Validador HTTP (API)` / servicio interno. |
| **Identidad de usuario, rol y suscripción de notificación** (`user_accounts`) | **Gestión de Usuarios (`USERS`)** | `Enrutador y Validador HTTP (API)` (autenticación/autorización) y `Adaptador de Despacho de Notificaciones (`NOTIF_ADAPTER`)` (token de destino). | Operaciones de verificación de identidad del componente `USERS`. |

### 2.4 Business rules and invariants enforced in data

| Business rule or invariant | Where it is enforced (component logic / data constraint / both) | How |
|---|---|---|
| **REQ-USR-003 BR-01 (Unicidad de sesión activa por etiqueta):** Un mismo `tagHash` no puede estar asociado simultáneamente a más de una sesión que no haya finalizado. | **Both** (Lógica en `MONITOR` + Restricción de base de datos en `monitoring_sessions`) | En lógica: `MonitoringUseCaseService.start()` verifica `findActiveByTagHash(tagHash).isEmpty()` y `processValidated()` aborta con error de integridad si retorna $>1$. En datos: **índice único parcial** en MongoDB sobre `{ tagHash: 1 }` filtrado por `{ status: { $ne: "MONITORING_FINISHED" } }`. |
| **REQ-USR-003 BR-02 / RNF-PRD-003 (Alerta única al alcanzar exactamente 3 fallos consecutivos con lector sano):** El contador `consecutiveMisses` es siempre $\ge 0$, solo sube con `TagScanOutcome(detected=false)` y cada `AbsenceIncident` abierto emite a lo sumo una alerta. | **Component logic** (`MonitoringSession` y `AbsenceIncident` en `MONITOR`) | `MonitoringSession.recordMiss(at, 3)` incrementa `consecutiveMisses`; cuando llega a $3$, si no hay un `AbsenceIncident` abierto lo crea con `alertDispatched = true` y retorna `true` una sola vez. Si llegan un 4to o 5to fallo consecutivo, el incidente sigue abierto con `alertDispatched == true` y `recordMiss()` retorna `false`. |
| **REQ-USR-003 BR-03 (Inmutabilidad y silenciamiento tras cierre voluntario):** Una sesión en estado `MONITORING_FINISHED` nunca vuelve a abrirse ni procesa lecturas tardías. | **Component logic** (`MonitoringSession` y `MonitoringUseCaseService` en `MONITOR`) | `findActiveByTagHash()` excluye sesiones en estado `MONITORING_FINISHED` y el método `MonitoringSession.recordMiss()` lanza/ignora cualquier operación si `!isActive()`. |
| **REQ-USR-003 BR-04 / RNF-PRD-003 (Aislamiento de fallos del lector):** Un error técnico del lector RFID nunca incrementa `consecutiveMisses`. | **Component logic** (`TelemetryIngestionService` + `MonitoringUseCaseService`) | Cuando `readerHealthy == false`, `TELEMETRY` instancia `ReaderFaultOutcome` (en lugar de `TagScanOutcome`). `MonitoringUseCaseService.processValidated()` captura `ReaderFaultOutcome` y llama a `recordReaderFault()`, cambiando el estado a `READ_ERROR` y manteniendo intacto `consecutiveMisses`. |
| **REQ-USR-002 BR-01 & BR-02 (Cota inferior cero y estado Lleno en cupos disponibles):** Los cupos libres nunca son negativos ($\ge 0$) y cuando llegan a $0$ el estado del parqueadero es `FULL`. | **Both** (Lógica en `BicycleParkingLot` + Restricción de validación en `bicycle_parking_lots`) | `BicycleParkingLot.applyOccupancy(occupiedCount, at)` rechaza conteos $< 0$, calcula `availableSpots = max(0, maxCapacity - currentOccupied)` y asigna `availabilityStatus = (availableSpots == 0) ? FULL : AVAILABLE`. |
| **ADR-0003 (Idempotencia ante reentregas MQTT `QoS 1`):** Todo `messageId` publicado por un nodo de borde produce efectos de dominio como máximo una vez. | **Both** (Lógica en `TelemetryIngestionService` + Clave primaria `_id` en `processed_telemetry_messages`) | `TelemetryMessageRepository.claim(messageId, receivedAt)` ejecuta una inserción atómica con `_id = messageId`. Si arroja clave duplicada, retorna `false` y `TelemetryIngestionService.accept()` devuelve `IngestionResult.DUPLICATE` sin invocar a `MONITOR` ni a `PARKING`. |

---

## 3. Interface Contract

Se especifica el contrato completo para la interacción crítica donde la ingesta de telemetría entrega una observación validada al componente de monitoreo de sesiones (como se modeló en el Taller de Clase 13).

**Interaction chosen** (from diagram 1.1, message `TELEMETRY ->> MONITOR: processValidated(outcome : ObservationOutcome)` through interface `MonitoringObservationPort`):
> Acuerdo de colaboración entre el componente **Ingesta y Validación de Telemetría (`TELEMETRY`)** (invocador) y el componente **Gestión de Sesiones y Alertas de Monitoreo (`MONITOR`)** (proveedor, implementado por `MonitoringUseCaseService`) a través del puerto `MonitoringObservationPort`.

**Desambiguación explícita de la firma `processValidated(outcome : ObservationOutcome) : ObservationProcessingSummary`:**
> 1. **Sobre el parámetro de entrada (`outcome : ObservationOutcome`):** Aunque `ObservationOutcome` es una clase abstracta base, en tiempo de ejecución **nunca es una estructura vacía**. Siempre contiene los atributos comunes de trazabilidad (`messageId : String`, `nodeId : String`, `observedAt : Instant`) y se instancia polimórficamente en uno de los subtipos concretos según el estado del hardware reportado por el nodo:
>    - **`TagScanOutcome` (cuando `readerHealthy == true`):** Incluye además `tagHash : String` y `detected : boolean`. Permite evaluar presencia (`true`) o ausencia (`false`) sobre una sesión activa.
>    - **`ReaderFaultOutcome` (cuando `readerHealthy == false`):** Incluye además `errorCode : String` y **omite intencionalmente** el campo `detected`, garantizando por tipos que una falla técnica del lector nunca pueda evaluarse como una ausencia de la bicicleta (`REQ-USR-003` BR-04).
> 2. **Sobre el valor de retorno (`ObservationProcessingSummary` en lugar de `void`):** En versiones preliminares del diseño el método aparecía con retorno `void` (o como `return (void)` en el diagrama de secuencia). Para eliminar toda ambigüedad entre vistas, se unificó la firma en ambos entregables devolviendo el objeto de valor inmutable `ObservationProcessingSummary(actionTaken, resultingSessionStatus, currentConsecutiveMisses, notificationResult)`. De esta forma, `TELEMETRY` y las pruebas automatizadas reciben confirmación explícita del efecto producido sin romper el encapsulamiento de `MonitoringSession`.

| Element | Specification |
|---|---|
| **Operation and purpose** | `processValidated(outcome : ObservationOutcome) : ObservationProcessingSummary`<br>**Propósito:** Actualizar el estado de custodia de una sesión activa y su contador de ausencias consecutivas a partir de una observación de borde previamente validada y deduplicada, disparando una alerta única si se alcanza el umbral de tres fallos consecutivos con el lector sano, o registrando el fallo técnico del lector sin penalizar el contador. |
| **Input** (parameters and types) | `outcome : ObservationOutcome` (objeto polimórfico inmutable, no nulo), que contiene:<br>• Atributos base: `messageId : String` (no vacío), `nodeId : String` (no vacío), `observedAt : Instant` (marca de tiempo válida).<br>• Si es subtipo `TagScanOutcome`: `tagHash : String` (hash SHA-256 de 64 caracteres hexadecimales), `detected : boolean`.<br>• Si es subtipo `ReaderFaultOutcome`: `errorCode : String` (código no vacío de error técnico del lector). |
| **Output** (successful result and data structure) | `ObservationProcessingSummary` (estructura de retorno para trazabilidad, ya reflejada en el diagrama de clases del Entregable 1 y en el Diagrama de Secuencia 1.1):<br>• `actionTaken : Enum { SESSION_RESET_DETECTED, MISS_INCREMENTED, ABSENCE_ALERT_TRIGGERED, READER_FAULT_RECORDED, NO_ACTIVE_SESSION_IGNORED }`<br>• `resultingSessionStatus : SessionStatus` (`IN_MONITORING`, `POSSIBLE_ABSENCE_DETECTED`, `READ_ERROR`, o `null` si fue ignorado)<br>• `currentConsecutiveMisses : int` ($\ge 0$)<br>• `notificationResult : DeliveryResult` (`SAVED_AND_SENT`, `DELIVERY_FAILED`, o `NOT_APPLICABLE`) |
| **Preconditions** (what the caller must satisfy before invoking) | 1. El invocador (`TELEMETRY`) **ya reclamó exitosamente** la unicidad de `outcome.messageId` mediante `TelemetryMessageRepository.claim()` (`IngestionResult.ACCEPTED`); nunca se invoca con mensajes duplicados.<br>2. El esquema del payload original fue validado (`schemaVersion` soportada y campos obligatorios presentes).<br>3. Si `readerHealthy == false` en el payload original, el invocador **debe** haber instanciado `ReaderFaultOutcome` y nunca `TagScanOutcome(detected=false)`. |
| **Postconditions** (what is guaranteed on successful completion) | 1. **Si `outcome` es `TagScanOutcome(detected = true)` y existe 1 sesión activa:** `consecutiveMisses` queda en `0`, cualquier `AbsenceIncident` abierto en la sesión se cierra con `closedAt = observedAt`, `status` pasa a `IN_MONITORING`, `lastObservedAt = observedAt` y la sesión queda persistida.<br>2. **Si `outcome` es `TagScanOutcome(detected = false)` y existe 1 sesión activa:** `consecutiveMisses` se incrementa en `+1` y `lastObservedAt = observedAt`.<br>&nbsp;&nbsp;• Si el nuevo `consecutiveMisses < 3`: `status` permanece en `IN_MONITORING` y **no** se invoca `NotificationDispatchPort`.<br>&nbsp;&nbsp;• Si el nuevo `consecutiveMisses == 3` (o $\ge 3$ sin incidente abierto): `status` cambia a `POSSIBLE_ABSENCE_DETECTED`, se abre un `AbsenceIncident` con `alertDispatched = true` y se invoca exactamente una vez `NotificationDispatchPort.sendAbsenceAlert()`.<br>&nbsp;&nbsp;• Si `consecutiveMisses > 3` y ya existe un `AbsenceIncident` abierto con `alertDispatched == true`: se persiste el nuevo contador pero **no** se envía una alerta repetida (`RNF-PRD-003`).<br>3. **Si `outcome` es `ReaderFaultOutcome`:** las sesiones activas asociadas a `nodeId` cambian su `status` a `READ_ERROR` y su `consecutiveMisses` **permanece exactamente igual** que antes de la llamada (`REQ-USR-003` BR-04).<br>4. **Si no existe sesión activa para `tagHash` (o ya está en `MONITORING_FINISHED`):** no se modifica ningún documento en `monitoring_sessions` y retorna `NO_ACTIVE_SESSION_IGNORED` (`BR-03`). |
| **Failure outcomes** (each failure, and what state is left after it) | • **`IntegrityViolationException (MultipleActiveSessions)`:** Si `findActiveByTagHash(tagHash)` retorna $> 1$ sesión activa (violación de `REQ-USR-003` BR-01). *Estado resultante:* ninguna de las sesiones se modifica ni se envían alertas; se registra evento crítico de auditoría.<br>• **`NotificationDeliveryFailure` (`DeliveryResult.DELIVERY_FAILED`):** Si al alcanzar el 3er fallo consecutivo el `NotificationDispatchPort` no logra contactar al proveedor externo (`Escenario 7`). *Estado resultante:* la sesión **sí** queda guardada en `POSSIBLE_ABSENCE_DETECTED` y el `AbsenceIncident` queda registrado con `deliveryResult = DELIVERY_FAILED` (nunca se declara entregada falsamente).<br>• **`PersistenceUnavailableException`:** Si `MonitoringSessionRepository` falla al leer o guardar en MongoDB. *Estado resultante:* no se emite alerta externa y la excepción se propaga a `TELEMETRY` para manejo de reintento. |
| **Invariants and side effects** (what must stay true, what may change) | **Invariantes:**<br>• Para toda `MonitoringSession`: `consecutiveMisses >= 0`.<br>• Una sesión con `status == MONITORING_FINISHED` jamás transiciona a otro estado ni genera alertas (`BR-03`).<br>• Cada `AbsenceIncident` dispara como máximo una solicitud `sendAbsenceAlert` durante toda su vida.<br>**Efectos secundarios autorizados:**<br>• Escritura del documento `MonitoringSession` en la colección `monitoring_sessions` y, únicamente en la transición al 3er fallo consecutivo, envío de alerta mediante `NotificationDispatchPort`. |

**Testable examples**

| Case | Before (State in `monitoring_sessions`) | Request (`processValidated(outcome)`) | Expected (State after & Output) |
|---|---|---|---|
| **1. Segundo fallo consecutivo (Debajo del umbral)** | `sessionId="ses_01"`, `tagHash="th_A"`, `status=IN_MONITORING`, `consecutiveMisses=1`, `incidents=[]` | `TagScanOutcome(msgId="m_10", nodeId="n_1", tagHash="th_A", detected=false, observedAt=T2)` | `status=IN_MONITORING`, `consecutiveMisses=2`, `incidents=[]`. Output: `(MISS_INCREMENTED, IN_MONITORING, 2, NOT_APPLICABLE)`. |
| **2. Tercer fallo consecutivo (Dispara alerta única, `BR-02`)** | `sessionId="ses_01"`, `tagHash="th_A"`, `status=IN_MONITORING`, `consecutiveMisses=2`, `incidents=[]` | `TagScanOutcome(msgId="m_11", nodeId="n_1", tagHash="th_A", detected=false, observedAt=T3)` | `status=POSSIBLE_ABSENCE_DETECTED`, `consecutiveMisses=3`, `incidents=[{openedAt: T3, alertDispatched: true}]`. Invoca `sendAbsenceAlert`. Output: `(ABSENCE_ALERT_TRIGGERED, POSSIBLE_ABSENCE_DETECTED, 3, SAVED_AND_SENT)`. |
| **3. Cuarto fallo consecutivo (No duplica alerta, `RNF-PRD-003`)** | `sessionId="ses_01"`, `tagHash="th_A"`, `status=POSSIBLE_ABSENCE_DETECTED`, `consecutiveMisses=3`, `incidents=[{openedAt: T3, alertDispatched: true}]` | `TagScanOutcome(msgId="m_12", nodeId="n_1", tagHash="th_A", detected=false, observedAt=T4)` | `status=POSSIBLE_ABSENCE_DETECTED`, `consecutiveMisses=4`. **No** invoca `sendAbsenceAlert`. Output: `(MISS_INCREMENTED, POSSIBLE_ABSENCE_DETECTED, 4, NOT_APPLICABLE)`. |
| **4. Reaparición del tag tras fallos (`REQ-USR-003` Escenario 2)** | `sessionId="ses_01"`, `tagHash="th_A"`, `status=POSSIBLE_ABSENCE_DETECTED`, `consecutiveMisses=4`, `incidents=[{openedAt: T3, closedAt: null}]` | `TagScanOutcome(msgId="m_13", nodeId="n_1", tagHash="th_A", detected=true, observedAt=T5)` | `status=IN_MONITORING`, `consecutiveMisses=0`, `incidents=[{openedAt: T3, closedAt: T5}]`. Output: `(SESSION_RESET_DETECTED, IN_MONITORING, 0, NOT_APPLICABLE)`. |
| **5. Fallo técnico del lector RFID (`REQ-USR-003` BR-04 / Escenario 5)** | `sessionId="ses_01"`, `nodeId="n_1"`, `status=IN_MONITORING`, `consecutiveMisses=2`, `incidents=[]` | `ReaderFaultOutcome(msgId="m_14", nodeId="n_1", errorCode="RFID_TIMEOUT", observedAt=T6)` | `status=READ_ERROR`, `consecutiveMisses=2` (intacto), `incidents=[]`. **No** invoca `sendAbsenceAlert`. Output: `(READER_FAULT_RECORDED, READ_ERROR, 2, NOT_APPLICABLE)`. |

---

## 4. Cross-Consistency & Changes to Deliverable 1

| Check | Result |
|---|---|
| Every participant in a sequence diagram is an actor, a component, a class or an external system from Deliverable 1 | **Cumple.** Todos los participantes (`Estudiante / Biciusuario`, `PWA`, `API`, `EDGE_AGENT`, `Broker MQTT`, `TELEMETRY`, `MONITOR`, `PARKING`, `MAP_QUERY`, `PERSIST_ADAPTER`, `NOTIF_ADAPTER`) provienen exactamente de la Sección 2.1 y 2.2 del Entregable 1 (`01_Architectural_and_Detailed_Design.md`). |
| Every message corresponds to a capability, operation or contract | **Cumple.** Cada mensaje de los diagramas 1.1 y 1.2 mapea en la tabla inferior a una operación de las clases detalladas de la Sección 3.2 del Entregable 1 (`start`, `stop`, `accept`, `claim`, `processValidated`, `recordDetected`, `recordMiss`, `recordReaderFault`, `findActiveByNodeId`, `updateFromObservation`, `applyOccupancy`, `markNodeFault`). |
| Every entity or document type is reflected in the class diagrams, or the reason it is not is stated | **Cumple.** `monitoring_sessions` corresponde a `MonitoringSession` + `AbsenceIncident`; `bicycle_parking_lots` corresponde a `BicycleParkingLot`; `processed_telemetry_messages` es la estructura gestionada por `TelemetryMessageRepository`. `user_accounts` y `registered_bicycles` pertenecen a los componentes `USERS` y `BIKES` (mantenidos a nivel arquitectónico en el Entregable 1 y referenciados por `studentId` y `tagHash`). |
| Every persisted information element has exactly one authoritative owner | **Cumple.** En la Sección 2.3 cada colección documental tiene un único componente propietario autoritativo (`MONITOR`, `PARKING`, `TELEMETRY`, `BIKES` y `USERS` respectivamente). |
| The contract agrees with the sequence diagram and with the data model (same behavior in all three views) | **Cumple.** El contrato de `processValidated(outcome)` en la Sección 3 describe exactamente las ramas `alt/opt` de la Fase 2 del Diagrama de Secuencia 1.1 (retornando `ObservationProcessingSummary`) y modifica los mismos campos (`status`, `consecutiveMisses`, `incidents[]`) definidos en el modelo documental de la Sección 2.2. |

**Changes made to Deliverable 1 because of this deliverable**
> Al concretar las secuencias de interacción, la propiedad de los datos y el contrato formal en este Entregable 2, identificamos y aplicamos **tres ajustes de refinamiento** sobre nuestro diseño de la Actividad 1 (`01_Architectural_and_Detailed_Design.md`):
> 1. **Vinculación de `nodeId` en `MonitoringSession` y adición de `findActiveByNodeId` para aislar fallos del lector (`REQ-USR-003` BR-04 / `RNF-PRD-003`):** En el diagrama de clases inicial de la Actividad 1, `ReaderFaultOutcome` solo contenía `errorCode`, por lo que al llegar un fallo técnico del lector, `MonitoringUseCaseService` no sabía qué sesiones activas pertenecían a ese biciparqueadero para pasarlas a `READ_ERROR`. En el Entregable 1 actualizado y en este Entregable 2 se incluyó `nodeId` en la clase base `ObservationOutcome`, en `MonitoringSession` y en el documento `monitoring_sessions`, además del método `findActiveByNodeId(nodeId)` en `MonitoringSessionRepository`.
> 2. **Extensión de `TELEMETRY` hacia `PARKING` mediante `OccupancyCountOutcome` y `ParkingOccupancyPort`:** En el primer borrador de texto de la Actividad 1 solo se había detallado el conteo RFID, dejando desconectada la flecha `TELEMETRY --> PARKING` que sí existía en nuestro diagrama `primerborradordiseño_v1v1.drawio`. Actualizamos la Sección 3 del Entregable 1 para incluir `OccupancyCountOutcome`, `ParkingOccupancyPort`, `ParkingAvailabilityService` y `BicycleParkingLot`, de modo que el Diagrama de Secuencia 1.2 (`REQ-USR-002`) respalde cada mensaje en clases y operaciones reales.
> 3. **Desambiguación y refinamiento del tipo de retorno en `MonitoringObservationPort.processValidated()`:** El primer borrador del diagrama de clases de la Actividad 1 declaraba este método con retorno `void` y mostraba a `ObservationOutcome` como una caja sin atributos en el segundo diagrama. Para eliminar cualquier ambigüedad, se incluyeron explícitamente los atributos de `ObservationOutcome` (`messageId`, `nodeId`, `observedAt`) y sus subtipos en ambos diagramas de clases y se unificó el retorno en todas las vistas a `ObservationProcessingSummary`, logrando que secuencia, clases y contrato describan exactamente el mismo comportamiento.

---

## 5. Open Questions

> 1. **Política de reintentos ante fallo del proveedor Push (`REQ-USR-003` Escenario 7):** Cuando `NotificationDispatchPort.sendAbsenceAlert()` devuelve `DELIVERY_FAILED`, el incidente se persiste con `deliveryResult = DELIVERY_FAILED`. Queda por definir con los interesados si un proceso programado debe reintentar el envío Push cada $X$ segundos o si basta con que el estudiante vea el estado `POSSIBLE_ABSENCE_DETECTED` al abrir la `PWA`.
> 2. **Cancelación de alertas en cola tras cierre voluntario (pregunta abierta de `REQ-USR-003`):** Si una sesión pasa a `MONITORING_FINISHED` mientras existía un reintento de notificación pendiente por caída previa de red, debe confirmarse que el `Adaptador de Despacho de Notificaciones` consulte o invalide las entregas pendientes asociadas a ese `sessionId`.
> 3. **Umbral de antigüedad (*staleness*) para biciparqueaderos desconectados en `REQ-USR-002`:** Si un nodo de borde pierde energía o red por completo y deja de publicar en el `Broker MQTT`, `lastUpdatedAt` en `bicycle_parking_lots` quedará estancado. Falta acordar cuántos minutos sin telemetría deben transcurrir para que `MAP_QUERY` muestre una advertencia de *"Dato no reciente"* en la `PWA`.
> 4. **Estrategia de generación y rotación de la sal (*salt*) para `tagHash`:** Debe definirse si el hash del código `EPC` de la etiqueta RFID se calcula en el `Agente de Adquisición de Borde` antes de publicarse por MQTT o al ingresar en `TELEMETRY`, asegurando consistencia con el registro inicial en el módulo `BIKES`.

---

## 6. Optional — AI-Assisted Design Reflection

> Durante el diseño del modelo de datos y de la interacción para `REQ-USR-002` y `REQ-USR-003`, una sugerencia inicial generada por IA propuso crear una base de datos independiente por cada módulo del backend (una base de datos para `USERS`, otra para `BIKES`, otra para `PARKING` y otra para `MONITOR`) y almacenar el campo `availableSpots` (cupos disponibles) como una columna persistida en la colección de parqueaderos, además de guardar una colección histórica con cada lectura RFID exitosa cada 30 segundos.
> **El equipo rechazó y modificó esa recomendación por tres razones de ingeniería:**
> 1. **Propiedad lógica vs. fragmentación física:** Siguiendo las guías de la Actividad 2, tener propietarios autoritativos claros (`MONITOR` sobre `monitoring_sessions`, `PARKING` sobre `bicycle_parking_lots`) no obliga a desplegar múltiples motores de bases de datos; mantuvimos una única instancia de `MongoDB` (`ADR-0004`) con colecciones desacopladas por componente.
> 2. **Eliminación de redundancia propensa a errores:** Rechazamos persistir `availableSpots` porque es un dato derivado ($\max(0, \text{maxCapacity} - \text{currentOccupied})$); calcularlo en `BicycleParkingLot.getAvailableSpots()` evita que una actualización parcial deje `maxCapacity`, `currentOccupied` y `availableSpots` matemáticamente inconsistentes.
> 3. **Minimización de datos y almacenamiento:** En lugar de guardar millones de documentos por cada lectura positiva cada 30 segundos, solo actualizamos `lastObservedAt` y `consecutiveMisses` en `MonitoringSession` y embebemos únicamente las rachas de ausencia reales (`AbsenceIncident`), reteniendo `processed_telemetry_messages` solo temporalmente (TTL 24h) para garantizar la idempotencia MQTT.

---

## 7. Consistency Checklist

- [x] Two use cases from the project, each traceable to a Use Case written in the requirements.
- [x] Each sequence diagram shows the main flow and at least one alternative or exception flow.
- [x] No business behavior is invented: anything unspecified is marked as an assumption or Open Question.
- [x] Section 2.1 explains what is NOT persisted as well as what is.
- [x] The data model has identifiers, relationships and constraints, not only boxes.
- [x] Every piece of principal information has one authoritative owner, and consumers are listed (Section 2.3).
- [x] The contract defines input, output, preconditions, postconditions and failure outcomes.
- [x] Sequence, data model and contract describe the same behavior.
- [x] Diagrams render correctly on GitHub (or the exported images are embedded).
# REQ-USR-002 — Sincronización inmediata de cupos disponibles

| | |
|---|---|
| **Status** | Draft |
| **Team / Author(s)** | Team 6 - Sebastian Bernal (@sebas2404), Rosario Agudelo (@Riam14), Fabian Tobar (@frtobarn), David Miguez (@D1010A1011), Johan Velasquez (@mattsar) |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-003 |

---

## 1. Overview

**Requirement Statement**
> El sistema debe calcular, actualizar y mostrar de forma inmediata el número exacto de cupos libres en cada biciparqueadero del campus cada vez que se registre el ingreso o la salida de una bicicleta, reflejando sin recarga manual la ocupación física real, presentando información consistente entre el mapa y la lista de parqueaderos, e indicando explícitamente cuando una zona alcance el 100 % de su capacidad.

**Type:** Functional
*(Clasificado con el Filtro de Tecnología Perfecta de la Clase 8: incluso con un computador perfecto —velocidad infinita, memoria ilimitada y cero fallos—, los biciusuarios y operadores seguirían necesitando consultar cuántos cupos libres existen en cada zona de parqueo y que dicha cifra cambie cuando entran o salen bicicletas. El cálculo y exposición de disponibilidad es funcional; la rapidez de actualización es su atributo de calidad asociado, especificado en `RNF-PRD-002` y `RNF-PRD-004`.)*

**Source / Evidence**
> Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja «1. Req. Funcionales (HU)», fila REQ-USR-002, Prioridad 1 - Crítica / Must Have): *"Como biciusuario u operador de biciparqueadero, quiero consultar en tiempo real el número exacto de cupos libres en cada zona de parqueo para conocer con certeza dónde hay espacio antes de desplazarme"*. Documentos base del proyecto (`3-user-stories-ia-assist.docx`, `5-requerimientos.docx` — Matriz de Estado del Descubrimiento: *"KNOW: El objetivo central es monitorear la disponibilidad de cupos en los biciparqueaderos"* y mitigar la condición de carrera cuando un parqueadero se llena mientras el estudiante va en camino). Pendiente de vincular el código formal de una *Discovery Sheet* o acta de taller JAD con usuarios.

**Need**
> Conocer con certeza y en todo momento en qué biciparqueaderos del campus hay cupos libres antes de desplazarse hacia ellos, con una cifra consistente en todas las vistas, así como supervisar el nivel de ocupación real de cada punto.

**Value / Rationale**
> Evitar que los biciusuarios pierdan tiempo desplazándose hacia biciparqueaderos que ya están llenos (eliminando la desincronización entre las bicicletas físicamente estacionadas y la información visible) y permitir a los operadores supervisar el aforo real en horas de máxima demanda, tomando decisiones con datos fiables.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> - **BR-01 (Fórmula de disponibilidad exacta):** El número de cupos disponibles de un biciparqueadero es siempre igual a su capacidad máxima configurada menos el número de bicicletas actualmente estacionadas ($\text{Cupos Libres} = \max(0,\ \text{Capacidad Total} - \text{Ocupación Actual})$), sin admitir valores negativos ($\ge 0$).
> - **BR-02 (Estado de parqueadero lleno):** Cuando el número de cupos libres llega a cero ($0$), el biciparqueadero alcanza el 100 % de su ocupación y debe marcarse explícitamente como *"Lleno / Sin disponibilidad"*, dejando de ser elegible para recomendaciones de parqueo (`REQ-USR-006`, `REQ-USR-007`).
> - **BR-03 (Consistencia de vista única entre mapa y lista):** Todos los actores (biciusuarios y operadores) que consulten un mismo biciparqueadero en el mismo instante deben visualizar exactamente la misma cifra de disponibilidad vigente, tanto en el mapa como en el listado.
> - **BR-04 (Actualización sin duplicidad):** Un mismo evento de ingreso o salida no debe producir modificaciones duplicadas en el conteo de disponibilidad.
> - **BR-05 (Tratamiento de anomalías):** Cuando exista una inconsistencia entre los eventos registrados y la ocupación física, el sistema debe identificar la condición y permitir su reconciliación (`REQ-USR-005`), sin presentar información contradictoria como si estuviera confirmada.

**Constraint(s)**
> - **Restricción legal y normativa (Privacidad y Habeas Data):** En cumplimiento de la Ley 1581 de 2012, el Decreto 1377 de 2013 y las políticas de la Universidad Nacional de Colombia (`RNF-ORG-001`), el mecanismo utilizado para determinar la ocupación física no debe almacenar grabaciones, imágenes ni datos que permitan identificar rostros o rastrear a transeúntes en el espacio público del campus.
> - **Restricción física y ambiental del entorno:** Los biciparqueaderos universitarios presentan variaciones de iluminación, clima, alto tráfico en cambios de clase y oclusiones físicas (bicicletas estacionadas tapando a otras) que limitan la precisión de lectura en sitio.
> - **Restricción de alcance:** Dado que `REQ-USR-001` (validación de acceso en portería) queda diferido para la Entrega Final (ver `ADR-0009`), los eventos de ocupación y liberación de cupos provienen del registro/finalización de sesiones de monitoreo (`REQ-USR-003`, `REQ-USR-004`) y del conteo de ocupación por visión local en la zona de parqueo.
> - **Independencia tecnológica:** Este requisito no establece una tecnología específica para detectar entradas/salidas, transmitir eventos, almacenar información o actualizar las interfaces.

**Assumption(s)**
> - Se asume que cada biciparqueadero incluido en el sistema tiene una capacidad máxima física claramente delimitada y previamente registrada (`REQ-USR-008`).
> - Se asume que los biciusuarios consultarán la disponibilidad desde sus dispositivos antes o durante su desplazamiento hacia el edificio de destino.
> - Se asume conectividad de red suficiente en los biciparqueaderos para transmitir las variaciones de ocupación hacia las vistas de consulta (ver `RNF-ORG-003` para la operación resiliente ante intermitencias).
> - Se asume que el mapa y la lista consultan una misma fuente lógica de disponibilidad.

**Dependenc(ies)**
> - `REQ-USR-008` (Administración de biciparqueaderos y capacidades) — registro previo de los biciparqueaderos activos y su capacidad máxima.
> - `REQ-USR-003` / `REQ-USR-004` (Monitoreo y finalización de sesión) — eventos de ingreso y salida de bicicletas, y el conteo de ocupación por visión local en la zona de parqueo.
> - `REQ-USR-005` (Conciliación de anomalías) — para corregir descuadres cuando ocurran anomalías físicas.
> - `RNF-PRD-002` (Oportunidad en la actualización), `RNF-PRD-004` (Disponibilidad del servicio) — restricciones no funcionales que acotan el comportamiento.

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| **Condición de carrera física en horas pico:** varios estudiantes consultan simultáneamente un biciparqueadero con 1 cupo libre y se dirigen a él a la vez. | High | High (usuarios llegan a un parqueadero recién llenado) | Actualizar la vista sin recarga manual en cuanto el cupo llegue a $0$ y enlazar con el desvío inmediato (`REQ-USR-007`). |
| **Desfase entre ocupación física real y cifra mostrada:** bicicletas mal ubicadas, oclusión física o retiros sin cerrar sesión descuadran el contador. | Medium | High (pérdida de confianza) | Permitir la conciliación de anomalías por el operador (`REQ-USR-005`) y validar el margen de error tolerable en terreno. |
| **Intermitencia de red en el campus:** el punto de parqueo o el teléfono del usuario pierden conexión, mostrando un dato desactualizado. | Medium | Medium | Mostrar la marca de tiempo de la última sincronización o un aviso *"Sin conexión / Dato no actualizado"* (`RNF-ORG-003`). |
| **Procesamiento duplicado de un mismo evento** que altere incorrectamente el conteo. | Medium | High | Deduplicación por identificador de evento/mensaje (`BR-04`, idempotencia MQTT descrita en el diseño). |
| **Rechazo de la comunidad universitaria por percepción de vigilancia.** | Medium | High | Publicar únicamente cifras numéricas anónimas de cupos libres, sin capturar ni almacenar información visual de personas (`RNF-ORG-001`). |

**Open Questions**
> 1. ¿Cuál es la latencia máxima admisible entre el registro de una entrada/salida y la actualización visible, y desde qué punto se mide (detección física, recepción o registro confirmado)? (En los documentos exploratorios se menciona hasta 30 s para barridos periódicos — ver `RNF-PRD-002`.)
> 2. ¿Qué regla aplica cuando dos o más eventos ocurren simultáneamente en un mismo parqueadero?
> 3. ¿Cómo debe presentarse la disponibilidad cuando un biciparqueadero pierde conexión temporalmente (último valor conocido con advertencia de hora, o *"Estado desconocido"*)?
> 4. Si un estudiante deja su bicicleta pero olvida iniciar sesión de monitoreo, ¿el cupo se descuenta por detección de ocupación en sitio o requiere conciliación del operador (`REQ-USR-005`)?
> 5. ¿Se requiere solo el número de cupos y el porcentaje de ocupación, o también una semaforización visual acordada con los estudiantes?

---

## 3. Priority & Estimation

**Priority model used:** MoSCoW *(conforme a la Matriz de Requerimientos de Usuario)*

**Priority assigned:**
> Because el propósito central de **BikeGuardian** es mantener una sincronización exacta e inmediata entre la ocupación física real y la disponibilidad consultable para optimizar la movilidad en horas de máxima demanda (matriz, fila REQ-USR-002, Prioridad 1 - Crítica), we assigned **Must Have (Prioridad 1 — Crítica)**, accepting the trade-off of priorizar la exactitud y actualización en tiempo real del contador de cupos por encima de funciones secundarias como la ingesta automatizada de horarios académicos (`REQ-USR-009`). We considered **Should Have** and didn't use it because sin información confiable y en tiempo real de los cupos libres, tanto la consulta directa de los biciusuarios como las recomendaciones de ruteo (`REQ-USR-006`, `REQ-USR-007`) carecen de utilidad.

**Estimate (confidence):** Medium
> Las reglas de cálculo de cupos ($\max(0, \text{Capacidad} - \text{Ocupación})$) y el comportamiento esperado en las vistas son claros y bien entendidos; sin embargo, la confianza no es alta porque depende de definir en campo los casos borde de bicicletas no registradas, oclusiones físicas, eventos concurrentes/duplicados y caídas temporales de conectividad.

---

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> Como **estudiante biciusuario u operador de biciparqueadero de la Universidad Nacional de Colombia**,
> quiero **consultar en tiempo real el número exacto de cupos libres en cada zona de parqueo y ver sus cambios al instante, de forma consistente entre el mapa y la lista, sin recargar la pantalla**,
> para **conocer con certeza dónde hay espacio disponible antes de desplazarme y supervisar la ocupación real del campus**.

*Verificación: el "quiero" expresa la capacidad de información actualizada que necesitan el ciclista y el operador, sin prescribir protocolos de red (WebSockets, polling) ni tecnologías de sensores específicas.*

### 4.2 Acceptance Criteria

**Scenario 1 — Disminución inmediata de cupos al registrarse un ingreso (Flujo Principal)**
> **Given** un biciparqueadero con capacidad máxima de $50$ espacios y $10$ cupos disponibles visibles
> **When** se registra el ingreso/estacionamiento de una nueva bicicleta
> **Then** el sistema actualiza de inmediato el contador público a $9$ cupos en las pantallas de todos los usuarios activos, sin recarga manual.

**Scenario 2 — Aumento inmediato de cupos al registrarse una salida (Flujo Principal)**
> **Given** un biciparqueadero con $0$ cupos disponibles (estado *"Lleno / 100 %"*)
> **When** un estudiante finaliza su estadía y retira su bicicleta (`REQ-USR-004`)
> **Then** el sistema incrementa de inmediato el contador a $1$ cupo y cambia el estado de *"Lleno"* a *"Con disponibilidad"* sin recarga manual.

**Scenario 3 — Biciparqueadero alcanza el 100 % de su capacidad (Alternativo / borde)**
> **Given** un biciparqueadero en el que solo queda $1$ cupo
> **When** una bicicleta ocupa ese último espacio
> **Then** el sistema fija el contador en $0$, muestra explícitamente *"Lleno (100 %)"* e impide valores negativos (`BR-01`, `BR-02`).

**Scenario 4 — Consistencia entre mapa y lista (Flujo Principal)**
> **Given** una disponibilidad registrada para un biciparqueadero
> **When** un estudiante u operador la consulta en el mapa y en la lista
> **Then** ambas representaciones muestran la misma cifra de cupos para ese parqueadero (`BR-03`).

**Scenario 5 — Evento duplicado (Alternativo)**
> **Given** que el sistema recibe de nuevo un evento de ingreso/salida ya procesado
> **When** intenta procesarlo
> **Then** no vuelve a aplicar su efecto sobre el conteo (`BR-04`).

**Scenario 6 — Pérdida de comunicación con el punto de parqueo (Excepción)**
> **Given** un usuario consultando el mapa/listado de disponibilidad
> **When** un biciparqueadero sufre una interrupción técnica o de red que impide conocer su ocupación en tiempo real
> **Then** el sistema advierte que la información de ese biciparqueadero no está sincronizada (*"Sincronización interrumpida / Estado por confirmar"*) en vez de presentar como actual una cifra desactualizada.

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Consultar y sincronizar disponibilidad de cupos en tiempo real |
| **Actor** | Estudiante biciusuario y Operador de biciparqueadero (primarios); Punto de detección de ocupación / Gestión de sesiones del biciparqueadero (secundario) |
| **Goal** | Visualizar en todo momento la cantidad exacta y actualizada de cupos libres en cada biciparqueadero, consistente entre mapa y lista, sin recargar manualmente. |
| **Trigger** | El usuario abre la vista de consulta de biciparqueaderos, o se produce una variación física de ocupación (ingreso, salida o ajuste) en cualquier zona. |
| **Precondition** | Los biciparqueaderos y sus capacidades máximas están registrados (`REQ-USR-008`) y los puntos de parqueo están activos. |

**Main Flow**
1. El biciusuario u operador accede al mapa o listado de biciparqueaderos del campus.
2. El sistema presenta para cada biciparqueadero su nombre, capacidad total, número exacto de cupos libres y estado de ocupación.
3. Se registra un cambio de ocupación en un biciparqueadero (ingreso de bicicleta o retiro/finalización de sesión).
4. El sistema verifica que el evento sea válido y no haya sido procesado previamente (`BR-04`).
5. El sistema recalcula de inmediato los cupos libres ($\max(0, \text{Capacidad Total} - \text{Ocupación Actual})$).
6. El sistema refleja automáticamente la nueva cifra en todas las pantallas abiertas (mapa y lista), sin recarga manual.

**Alternative Flow**
> - **A1 — 100 % de ocupación (Paso 5):** si el cálculo arroja $0$ cupos, el sistema marca el biciparqueadero como *"Lleno (100 %)"* en todas las pantallas activas.
> - **A2 — Ajuste administrativo/conciliación (Paso 3):** si un operador concilia una anomalía (`REQ-USR-005`) o un administrador modifica la capacidad (`REQ-USR-008`), el sistema ejecuta el mismo recálculo inmediato y actualiza todas las vistas.
> - **A3 — Evento repetido (Paso 4):** el sistema identifica que el evento ya fue procesado y evita aplicar su efecto de nuevo.

**Exception**
> - **E1 — Falla de sincronización / pérdida de conexión (Pasos 3–6):** si un punto de parqueo deja de reportar, el sistema lo marca con *"Sincronización interrumpida / Estado por confirmar"* en lugar de garantizar que el último número sigue siendo exacto.
> - **E2 — Intento de descuento por debajo de cero (Paso 5):** si por una anomalía se detecta un ingreso con el contador ya en $0$, el sistema mantiene el indicador en $0$ (*"Lleno"*) y registra la discrepancia para conciliación (`REQ-USR-005`).

**Postcondition**
> Todas las pantallas de consulta activas muestran la misma cifra de cupos libres, coincidiendo con la ocupación física registrada en cada biciparqueadero.

**Flow Diagram**

```mermaid
flowchart TD
    A([Trigger: usuario consulta disponibilidad o cambia la ocupación física]) --> B["1. Mostrar cupos libres actuales por biciparqueadero"]
    B --> C["2. Recibir evento de ingreso, salida o ajuste"]
    C --> D{"¿Evento válido y no procesado? (BR-04)"}
    D -- "Evento repetido" --> ALT3["ALTERNATIVA A3: no reaplicar el evento"]
    ALT3 --> Z2
    D -- "Punto no sincronizado" --> X["EXCEPCIÓN E1: mostrar 'Sincronización interrumpida'"]
    X --> Z(["Postcondición: usuario informado sin datos engañosos"])
    D -- "Sí" --> E["3. Recalcular: Cupos = max(0, Capacidad - Ocupación)"]
    E --> F{"¿Cupos Libres <= 0?"}
    F -- "Sí (= 0)" --> G["ALTERNATIVA A1 / EXCEPCIÓN E2: fijar en 0 y marcar 'Lleno (100%)'"]
    F -- "No (> 0)" --> H["4. Mantener estado 'Disponible' con cifra exacta"]
    G --> I["5. Actualizar mapa y lista de todos los usuarios al instante (BR-03)"]
    H --> I
    I --> Z2(["Postcondición: disponibilidad pública sincronizada con la ocupación real"])

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,C,E,H,I mainflow;
    class G,ALT3 alt;
    class X exception;
```

---

## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia (matriz `Requerimientos_Usuario_Bike_Guardian.xlsx`, fila REQ-USR-002; `5-requerimientos.docx` — *"KNOW: El objetivo central es monitorear la disponibilidad de cupos en los biciparqueaderos"*; condición de carrera en horas pico) → Necesidad: *"Conocer con certeza y en tiempo real cuántos cupos libres hay en cada biciparqueadero antes de dirigirse a él"* → `REQ-USR-002` (Historia de Usuario `HU-003`).

**Forward — what will this affect?**
> `REQ-USR-002` → **Diseño:** modelo de estado de aforo por biciparqueadero (`BicycleParkingLot`), mecanismo de actualización de vistas en tiempo real y componentes de mapa/listado — ver `docs/design/01_Architectural_and_Detailed_Design.md` (componentes `PARKING`, `MAP_QUERY`, `TELEMETRY`) y `docs/design/02_Interaction_and_Data_Design.md` (Diagrama de Secuencia 1.2) → **Implementación:** servicio de cálculo de cupos, integración con eventos de `REQ-USR-003`/`REQ-USR-004`, conciliación de `REQ-USR-005` y capacidades de `REQ-USR-008`, y vistas para biciusuarios/operadores → **Pruebas:** concurrencia, idempotencia y actualización automática sin recarga, basadas en los Escenarios 1–6.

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

> Si cambia la forma de contabilizar la ocupación (p. ej. reservar cupos anticipadamente mientras el ciclista va en ruta en vez de descontarlos solo al estacionar), cambiarían las **Reglas de Negocio** (`BR-01`), los **Criterios de Aceptación**, los **Riesgos** de condición de carrera, las **Dependencias** con el ruteo (`REQ-USR-006`, `REQ-USR-007`), el **Diseño Futuro** y las **Pruebas**.

---

## 6. Validation — Quality Gate

- [x] **Valid?** Responde a la necesidad central confirmada en la matriz y la documentación del proyecto.
- [ ] **Clear / Unambiguous?** La actualización automática y la regla de cálculo son claras, pero falta cerrar con los interesados el umbral máximo de latencia tolerable, la regla de concurrencia y la visualización ante pérdida temporal de conexión.
- [x] **Atomic?** Se enfoca en el cálculo, sincronización y visualización consistente (mapa+lista) de cupos, delegando ruteo (`REQ-USR-006`/`007`) y alertas de seguridad (`REQ-USR-003`) a sus propios requisitos.
- [x] **Necessary?** Indispensable; sin sincronización de cupos en tiempo real se incumple el propósito principal de **BikeGuardian**.
- [ ] **Feasible?** La sincronización hacia las pantallas es factible, pero la exactitud frente a la ocupación física real requiere validar en terreno el manejo de bicicletas no registradas y oclusiones.
- [x] **Verifiable?** Verificable contrastando el conteo físico contra el número mostrado y comprobando que cambie sin recargar la página.
- [x] **Consistent?** Consistente con el diferimiento de `REQ-USR-001` (`ADR-0009`) y con `REQ-USR-003`, `REQ-USR-004`, `REQ-USR-005`, `REQ-USR-006`, `REQ-USR-007`, `REQ-USR-008`.
- [ ] **Complete enough?** Quedan preguntas abiertas (Sección 2) sobre latencia, concurrencia, duplicidad y disponibilidad no confirmada.
- [x] **Traceable?** Todos los elementos provienen de la matriz y los documentos del proyecto sin inventar políticas no declaradas.

> **Nota de auditoría (Quality Gate):** se mantienen sin marcar **Clear/Unambiguous**, **Feasible** y **Complete enough** hasta resolver las preguntas abiertas (re-especificar en Clase 9) y validar en terreno el margen de precisión del conteo físico (re-elicitar en Clase 8).

<!--
NOTA DE CONSOLIDACIÓN (CL-02): Este archivo es el REQ-USR-002 canónico. Reemplaza y fusiona
el antiguo duplicado `REQ_USER_002.md` (eliminado), alineando el título y los criterios con la
Matriz de Requerimientos de Usuario. Historia de usuario vinculada: HU-003.
-->

<!--
HOW TO USE THIS TEMPLATE
------------------------
1. Copy this file and rename it to the requirement's ID, e.g. REQ-01.md.
2. Fill in every section. If a section genuinely does not apply to this
   requirement (not every requirement has a Business Rule or a Constraint),
   write "N/A — none identified" and say why in one line. Never invent
   content to fill a blank cell — that breaks the rule we've followed since
   Class 8: specification is not invention.
3. If something is unknown rather than inapplicable, use the Open
   Questions section instead of guessing.
4. See REQ-07_Example.md (Food Delivery System) for a fully filled-in
   reference before you start.
-->
# [REQ-USR-002] — [Sincronización inmediata de cupos disponibles]

| | |
|---|---|
| **Status** | Draft (especificado a partir de artefactos del proyecto; pendiente de validación de campo) |
| **Team / Author(s)** | Team 6 - @D1010A1011, @frtobarn, @mattsar, @Riam14, @sebas2404 |
| **Date** | 12/10/2026 |
| **Linked User Story / AC** | UH-2 (Disponibilidad en tiempo real vinculada a UH-1 de ruteo y UH-3 de monitoreo) |

---

## 1. Overview

**Requirement Statement**
> El sistema debe calcular, actualizar y mostrar de forma inmediata el número exacto de cupos libres en cada biciparqueadero del campus cada vez que se registre el ingreso o la salida de una bicicleta, reflejando sin recarga manual la ocupación física real e indicando explícitamente cuando una zona alcance el 100% de su capacidad.

**Type:** Functional
*(Classified using the Perfect Technology Filter from Class 8: incluso con un computador perfecto —velocidad infinita, memoria ilimitada y cero fallos—, los biciusuarios y operadores seguirían necesitando consultar cuántos cupos libres existen en cada zona de parqueo y que dicha cifra cambie cuando entran o salen bicicletas. El cálculo y exposición de disponibilidad es funcional; la rapidez de actualización es su atributo de calidad asociado.)*

**Source / Evidence**
> Documentos base del proyecto (`3-user-stories-ia-assist.docx`, `5-requerimientos (1).docx` y `5-requerimientos.docx` — Matriz de Estado del Descubrimiento, donde se establece como información confirmada *"KNOW: El objetivo central es monitorear la disponibilidad de cupos en los biciparqueaderos"* y mitigar la condición de carrera cuando un parqueadero se llena mientras el estudiante va en camino). Falta vincular el código formal de una *Discovery Sheet* o acta de taller JAD con usuarios.

**Need**
> Conocer con certeza y en todo momento en qué biciparqueaderos del campus hay cupos libres antes de desplazarse hacia ellos, así como supervisar el nivel de ocupación real de cada punto.

**Value / Rationale**
> Evitar que los biciusuarios pierdan tiempo desplazándose hacia biciparqueaderos que ya están llenos (eliminando la desincronización entre las bicicletas físicamente estacionadas y la información visible) y permitir a los operadores supervisar el aforo real en horas de máxima demanda.

---

## 2. Context — A Requirement Rarely Stands Alone

**Business Rule(s)**
> - **BR-01 (Fórmula de disponibilidad exacta):** El número de cupos disponibles de un biciparqueadero es siempre igual a su capacidad máxima configurada menos el número de bicicletas actualmente estacionadas ($\text{Cupos Libres} = \text{Capacidad Total} - \text{Ocupación Actual}$), sin admitir valores negativos ($\ge 0$).
> - **BR-02 (Estado de parqueadero lleno):** Cuando el número de cupos libres llega a cero ($0$), el biciparqueadero alcanza el 100% de su ocupación y debe marcarse explícitamente como *"Lleno / Sin disponibilidad"*, dejando de ser elegible para recomendaciones de parqueo.
> - **BR-03 (Consistencia de vista única):** Todos los actores (biciusuarios y operadores) que consulten un mismo biciparqueadero en el mismo instante deben visualizar exactamente la misma cifra de disponibilidad vigente.

**Constraint(s)**
> - **Restricción legal y normativa (Privacidad y Habeas Data):** En cumplimiento de la Ley 1581 de 2012, el Decreto 1377 de 2013 y las políticas de la Universidad Nacional de Colombia (`5-requerimientos.docx`), el mecanismo utilizado para determinar la ocupación física no debe almacenar grabaciones, imágenes ni datos que permitan identificar rostros o rastrear a transeúntes en el espacio público del campus.
> - **Restricción física y ambiental del entorno:** Los biciparqueaderos universitarios presentan variaciones de iluminación, clima, alto tráfico en cambios de clase y oclusiones físicas (bicicletas estacionadas tapando a otras) que limitan la precisión de lectura en sitio (`5-requerimientos (1).docx`).
> - **Restricción de alcance:** Dado que no se implementará `REQ-USR-001` como control de acceso independiente en portería, los eventos de ocupación y liberación de cupos provienen del registro/finalización de sesiones (`REQ-USR-003`) o del conteo directo en la zona de parqueo.

**Assumption(s)**
> - Se asume que cada biciparqueadero incluido en el sistema tiene una capacidad máxima física claramente delimitada y previamente registrada.
> - Se asume que los biciusuarios consultarán la disponibilidad desde sus dispositivos antes o durante su desplazamiento hacia el edificio de destino.
> - Se asume que existe conectividad de red suficiente en los biciparqueaderos para transmitir las variaciones de ocupación hacia las vistas de consulta.

**Dependenc(ies)**
> - Registro previo de los biciparqueaderos activos y su capacidad máxima total (`REQ-USR-008` — Administración de biciparqueaderos y capacidades).
> - Eventos de ingreso y salida de bicicletas generados por el flujo de monitoreo de presencia (`REQ-USR-003`) y/o por el mecanismo de detección de ocupación en la zona de parqueo.
> - Mecanismo de conciliación operativa (`REQ-USR-005`) para corregir descuadres cuando ocurran anomalías físicas en el parqueadero.

**Risk(s)**

| Risk | Likelihood | Impact | Mitigation (optional) |
|---|---|---|---|
| **Condición de carrera física en horas pico:** Varios estudiantes consultan simultáneamente un biciparqueadero donde solo queda 1 cupo libre y se dirigen hacia él al mismo tiempo. | High | High (usuarios llegan a un parqueadero recién llenado) | Actualizar automáticamente la pantalla sin recarga manual en cuanto el cupo llegue a $0$ y enlazar con el aviso de desvío inmediato (`REQ-USR-007`). |
| **Desfase entre ocupación física real y cifra mostrada:** Bicicletas mal ubicadas, oclusión física o retiros sin cerrar sesión descuadran el contador frente a la realidad del sitio. | Medium | High (pérdida de confianza en el sistema) | Permitir la conciliación de anomalías por parte del operador (`REQ-USR-005`) y validar el margen de error tolerable en terreno. |
| **Intermitencia de red en el campus (ej. caída de red inalámbrica):** El punto de parqueo o el teléfono del usuario pierden conexión temporalmente, mostrando un dato desactualizado. | Medium | Medium | Mostrar en la interfaz la marca de tiempo de la última sincronización o un aviso de *"Sin conexión / Dato no actualizado"* cuando se pierda comunicación. |
| **Rechazo de la comunidad universitaria por percepción de vigilancia:** Desconfianza estudiantil ante sensores o dispositivos instalados en los biciparqueaderos. | Medium | High | Publicar únicamente cifras numéricas anónimas de cupos libres, sin capturar ni almacenar información visual de personas (`5-requerimientos.docx`). |

**Open Questions**
> 1. ¿Cuál es el margen de error máximo tolerable en el conteo de cupos libres y el tiempo máximo de actualización aceptado por los interesados (en los documentos exploratorios se menciona un máximo de 1.5 s para accesos y hasta 30 s para barridos periódicos)?
> 2. ¿Cómo debe presentarse la disponibilidad al usuario cuando un biciparqueadero pierde conexión temporalmente (mostrar el último valor conocido con advertencia de hora o marcarlo como *"Estado desconocido"*)?
> 3. Si un estudiante deja su bicicleta física en el racor pero olvida iniciar sesión de monitoreo en el sistema, ¿el cupo se descuenta mediante detección automática de presencia en sitio o requiere conciliación del operador?
> 4. ¿Se requiere mostrar únicamente el número de cupos libres y el porcentaje de ocupación, o también una semaforización visual (ej. Alta, Media, Lleno) acordada en taller con los estudiantes?

---

## 3. Priority & Estimation

**Priority model used:** MoSCoW

**Priority assigned:**
> Because el propósito central de **Bike Guardian** es mantener una sincronización exacta e inmediata entre la ocupación física real y la disponibilidad consultable para optimizar la movilidad en horas de máxima demanda (`5-requerimientos.docx`), we assigned **Must Have (Prioridad 1 - Crítica)**, accepting the trade-off of priorizar la exactitud y actualización en tiempo real del contador de cupos por encima de funciones secundarias como la ingesta automatizada de horarios académicos (`REQ-USR-009`). We considered **Should Have** and didn't use it because sin información confiable y en tiempo real de los cupos libres, tanto la consulta directa de los biciusuarios como las recomendaciones de ruteo (`REQ-USR-006`, `REQ-USR-007`) carecen de utilidad.

**Estimate (confidence):** Medium
> Las reglas de cálculo de cupos ($\text{Capacidad} - \text{Ocupación}$) y el comportamiento esperado en las vistas de usuario son claros y bien entendidos; sin embargo, la confianza no es alta todavía porque depende de definir cómo se resolverán en campo los casos borde de bicicletas no registradas, oclusiones físicas y caídas temporales de conectividad en el campus.

---

## 4. Representations — Requirement ≠ Representation

### 4.1 User Story

> Como **estudiante biciusuario u operador de biciparqueadero de la Universidad Nacional de Colombia**,
> quiero **consultar en tiempo real el número exacto de cupos libres en cada zona de parqueo y ver sus cambios al instante sin recargar la pantalla**,
> para **conocer con certeza dónde hay espacio disponible antes de desplazarme y supervisar la ocupación real del campus**.

*Check yourself: el "quiero" expresa la capacidad de información actualizada que necesitan el ciclista y el operador, sin prescribir protocolos de red (como WebSockets o polling) ni tecnologías de sensores específicas.*

### 4.2 Acceptance Criteria

**Scenario 1 — Disminución inmediata de cupos al registrarse un ingreso (Normal Path)**
> **Given** un biciparqueadero con capacidad máxima de $50$ espacios y $10$ cupos disponibles visibles en las pantallas de consulta  
> **When** se registra el ingreso/estacionamiento de una nueva bicicleta en dicho biciparqueadero  
> **Then** el sistema actualiza de forma inmediata el contador público a $9$ cupos disponibles en las pantallas de todos los usuarios activos sin requerir recarga manual.

**Scenario 2 — Aumento inmediato de cupos al registrarse una salida (Normal Path)**
> **Given** un biciparqueadero con $0$ cupos disponibles (en estado *"Lleno / 100% de ocupación"*)  
> **When** un estudiante finaliza su estadía y retira su bicicleta del biciparqueadero  
> **Then** el sistema incrementa de forma inmediata el contador a $1$ cupo disponible y cambia el estado visual del biciparqueadero de *"Lleno"* a *"Con disponibilidad"* sin recarga manual.

**Scenario 3 — Biciparqueadero alcanza el 100% de su capacidad máxima (Boundary / Alternative Path)**
> **Given** un biciparqueadero en el que solo queda $1$ cupo disponible  
> **When** una bicicleta ingresa y ocupa ese último espacio libre  
> **Then** el sistema actualiza el contador a $0$ cupos disponibles, muestra explícitamente que el biciparqueadero alcanzó el 100% de su capacidad (*"Lleno"*) e impide que el contador tome valores negativos.

**Scenario 4 — Pérdida de comunicación con el punto de parqueo (Exception Path)**
> **Given** un usuario consultando el listado o mapa de disponibilidad del campus  
> **When** un biciparqueadero sufre una interrupción técnica o de red que impide conocer su ocupación en tiempo real  
> **Then** el sistema advierte claramente que la información de ese biciparqueadero no está sincronizada en tiempo real (evitando presentar como actual una cifra desactualizada).

### 4.3 Use Case

| Field | |
|---|---|
| **Use Case name** | Consultar y sincronizar disponibilidad de cupos en tiempo real |
| **Actor** | Estudiante biciusuario y Operador de biciparqueadero (actores primarios); Punto de Detección / Gestión de Sesiones del Biciparqueadero (actor secundario) |
| **Goal** | Visualizar en todo momento la cantidad exacta y actualizada de cupos libres en cada biciparqueadero sin recargar manualmente la vista. |
| **Trigger** | El usuario abre la vista de consulta de biciparqueaderos o se produce una variación física de ocupación (ingreso, salida o ajuste) en cualquier zona de parqueo. |
| **Precondition** | Los biciparqueaderos y sus capacidades máximas están registrados en el sistema y los puntos de parqueo se encuentran activos. |

**Main Flow**
1. El biciusuario u operador accede al mapa o listado de biciparqueaderos del campus.
2. El sistema presenta para cada biciparqueadero su nombre, capacidad total, número exacto de cupos libres actuales y estado de ocupación.
3. En un biciparqueadero del campus se registra un cambio de ocupación (ingreso de una bicicleta o retiro/finalización de sesión).
4. El sistema recalcula de inmediato los cupos libres ($\text{Cupos Libres} = \text{Capacidad Total} - \text{Ocupación Actual}$).
5. El sistema transmite y refleja automáticamente la nueva cifra en todas las pantallas abiertas por biciusuarios y operadores, sin que estos deban refrescar la vista manualmente.

**Alternative Flow**
> - **A1 — Biciparqueadero alcanza el 100% de ocupación (Paso 4):** Si tras un ingreso el cálculo arroja $0$ cupos libres, el sistema marca el biciparqueadero como *"Lleno (100%)"* en todas las pantallas activas para evitar que nuevos ciclistas se dirijan hacia él.
> - **A2 — Ajuste por conciliación o cambio de capacidad administrativa (Paso 3):** Si un operador concilia una anomalía (`REQ-USR-005`) o un administrador modifica la capacidad del parqueadero (`REQ-USR-008`), el sistema ejecuta el mismo recálculo inmediato y actualiza todas las vistas abiertas.

**Exception**
> - **E1 — Falla de sincronización o pérdida de conexión con el biciparqueadero (Pasos 3–5):** Si el sistema detecta que un punto de parqueo dejó de reportar su estado, marca dicho biciparqueadero con un indicador de *"Sincronización interrumpida / Estado por confirmar"* en lugar de asegurar que el último número de cupos sigue siendo exacto.
> - **E2 — Intento de descuento por debajo de cero (Paso 4):** Si por una anomalía física se detecta un evento de ingreso cuando el contador ya está en $0$, el sistema mantiene el indicador público en $0$ cupos disponibles (*"Lleno"*) y registra la discrepancia para conciliación operativa (`REQ-USR-005`).

**Postcondition**
> Todas las pantallas de consulta activas muestran exactamente la misma cifra de cupos libres, coincidiendo con la ocupación física registrada en cada biciparqueadero del campus.

**Flow Diagram**

```mermaid
flowchart TD
    A([Trigger: Usuario consulta disponibilidad o cambia ocupación física]) --> B["1. Mostrar cupos libres actuales por biciparqueadero"]
    B --> C["2. Recibir evento de ingreso, salida o ajuste en un biciparqueadero"]
    C --> D{"¿Punto de parqueo sincronizado y operativo?"}
    D -- "No" --> X["EXCEPCIÓN E1: Mostrar aviso 'Sincronización interrumpida'"]
    X --> Z(["Postcondición: Usuario informado sin datos engañosos"])
    D -- "Sí" --> E["3. Recalcular: Cupos Libres = Capacidad Total - Ocupación Actual"]
    E --> F{"¿Cupos Libres <= 0?"}
    F -- "Sí (= 0)" --> G["ALTERNATIVA A1 / E2: Fijar en 0 cupos y marcar 'Lleno (100%)'"]
    F -- "No (> 0)" --> H["4. Mantener estado 'Disponible' con cifra exacta"]
    G --> I["5. Actualizar vistas de todos los usuarios al instante sin recarga manual"]
    H --> I
    I --> Z2(["Postcondición: Disponibilidad pública sincronizada con ocupación real"])

    classDef mainflow fill:#1E2761,color:#ffffff,stroke:#1E2761;
    classDef alt fill:#F2A541,color:#1E2761,stroke:#F2A541;
    classDef exception fill:#B3261E,color:#ffffff,stroke:#B3261E;
    class B,C,E,H,I mainflow;
    class G alt;
    class X exception;
```

---

## 5. Traceability & Impact

**Backward — why does this requirement exist?**
> Evidencia en artefactos de elicitación (`5-requerimientos.docx` — Matriz *KNOWN: El objetivo central es monitorear la disponibilidad de cupos en los biciparqueaderos*; `3-user-stories-ia-assist.docx` y `6- historias de usuario.docx` — problema de desplazarse a parqueaderos llenos y condición de carrera en horas pico) → Necesidad `N-02`: *"Conocer con certeza y en tiempo real cuántos cupos libres hay en cada biciparqueadero antes de dirigirse a él"* → `REQ-USR-002`.

**Forward — what will this affect?**
> `REQ-USR-002` → **Diseño:** modelo de estado de aforo por biciparqueadero, mecanismo de notificación de cambios en tiempo real hacia clientes conectados (push/suscripción de eventos de actualización de vista) y componentes visuales de mapa/listado de disponibilidad → **Implementación:** servicio de cálculo de cupos, integración con eventos de `REQ-USR-003` (monitoreo), `REQ-USR-005` (conciliación) y `REQ-USR-008` (capacidades), y vistas para biciusuarios/operadores → **Pruebas:** pruebas de concurrencia y verificación de actualización automática sin recarga manual basadas en los Escenarios 1 a 4 de la Sección 4.2.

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

> Si cambia la forma en que se contabiliza la ocupación (por ejemplo, reservar cupos anticipadamente mientras el ciclista va en ruta en vez de descontarlos solo al estacionar), cambiarían las **Reglas de Negocio (`BR-01`)**, los **Criterios de Aceptación**, los **Riesgos** de condición de carrera, las **Dependencias** con el ruteo (`REQ-USR-006`, `REQ-USR-007`), el **Diseño Futuro** y las **Pruebas**.

---

## 6. Validation — Quality Gate

- [x] **Valid?** Responde directamente a la necesidad central confirmada en la documentación del proyecto (`5-requerimientos.docx` y `3-user-stories-ia-assist.docx`).
- [ ] **Clear / Unambiguous?** El comportamiento de actualización automática y la regla de cálculo son claros, pero falta cerrar con los interesados las preguntas abiertas sobre el umbral máximo de latencia tolerable y la visualización ante pérdida temporal de conexión.
- [x] **Atomic?** Se enfoca exclusivamente en el cálculo, sincronización y visualización en tiempo real de los cupos disponibles por biciparqueadero, delegando el ruteo (`REQ-USR-006`) y las alertas de seguridad (`REQ-USR-003`) a sus propios requerimientos.
- [x] **Necessary?** Es indispensable; sin sincronización de cupos en tiempo real se incumple el propósito principal del sistema **Bike Guardian**.
- [ ] **Feasible?** La sincronización hacia las pantallas es totalmente factible, pero la exactitud frente a la ocupación física real requiere validar en terreno el manejo de bicicletas no registradas u oclusiones (`5-requerimientos (1).docx`).
- [x] **Verifiable?** Es directamente verificable contrastando el conteo físico de bicicletas en el biciparqueadero contra el número mostrado en los dispositivos de los usuarios y comprobando que cambie sin recargar la página.
- [x] **Consistent?** Es consistente con la exclusión de `REQ-USR-001` y se articula limpiamente con `REQ-USR-003`, `REQ-USR-005`, `REQ-USR-006`, `REQ-USR-007` y `REQ-USR-008`.
- [ ] **Complete enough?** Quedan 4 preguntas abiertas en la Sección 2 (*Open Questions*) sobre casos borde operativos que deben responderse antes de darlo por cerrado.
- [x] **Traceable?** Todos los elementos provienen de los documentos suministrados del proyecto sin inventar políticas institucionales no declaradas.

> **Nota de auditoría (Quality Gate):** Se mantienen sin marcar **Clear/Unambiguous**, **Feasible** y **Complete enough** hasta que el equipo resuelva las 4 preguntas de *Open Questions* (re-especificar en Clase 9) y valide mediante observación directa en los biciparqueaderos de la UNAL (`5-requerimientos (1).docx`) el margen de precisión del conteo físico (re-elicitar en Clase 8).

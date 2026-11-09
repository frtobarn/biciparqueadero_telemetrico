# RNF-PRD-003 — Prevención de falsas alarmas por fallos técnicos

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-002, HU-004 |

## 1. Overview

### Requirement Statement
El sistema debe distinguir una ausencia de bicicleta de un fallo de sensor o comunicación, no generar alertas de retiro no autorizado atribuibles a fallos técnicos y emitir como máximo una notificación inicial por incidente hasta que cambie el estado del incidente.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz exige cero alertas de robo durante fallo de sensor/comunicaciones y máximo una notificación inicial por incidente hasta cambio de estado.

### Need
Evitar falsas alarmas y notificaciones repetidas.

### Value / Rationale
Mejora la confianza y reduce intervenciones innecesarias.

## 2. Context

### Business Rule(s)
Debe existir un mecanismo para identificar fallos técnicos y correlacionarlos con el monitoreo.

### Constraint(s)
El diagnóstico depende de telemetría suficiente y estados observables.

### Assumption(s)
“Cero alertas” debe verificarse en escenarios de fallo definidos; la matriz no enumera todos los modos de fallo.

### Dependenc(ies)
REQ-USR-003; REQ-USR-004; REQ-USR-005; RNF-PRD-002

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Definir taxonomía de fallos, estados del incidente, ventana de deduplicación y pruebas de inyección de fallos.
- ¿Qué evidencia objetiva aceptará el responsable del requisito para aprobar su cumplimiento?

## 3. Priority & Estimation

### Priority model used
**MoSCoW**, tomando como referencia la prioridad consignada en la matriz de requerimientos de usuario. No se ha recalculado mediante una técnica cuantitativa.

### Priority assigned
**Must (Crítica)**. Se conserva la clasificación reportada por la matriz. La prioridad deberá revisarse si la validación de fuentes modifica el alcance o las dependencias.

### Estimate (confidence)
**Low — pendiente.** No se asignan puntos ni horas sin una descomposición técnica y estimación del equipo.

## 4. Representations

### User Story
> **Como** estudiante / operador  
> **Quiero** evitar falsas alarmas y notificaciones repetidas.  
> **Para** mejora la confianza y reduce intervenciones innecesarias.

### Acceptance Criteria

**Escenario normal — Fallo de sensor no genera alerta de robo**
- **Dado** una sesión activa y un fallo técnico o caída de comunicación del punto de lectura,
- **Cuando** el sistema deja de recibir lecturas por esa causa,
- **Entonces** registra «Error de lectura», **no incrementa** el contador de ausencias y emite **0 alertas** de retiro no autorizado atribuibles al fallo técnico.

**Escenario alternativo — Una sola notificación por incidente**
- **Dado** un incidente de posible ausencia ya notificado,
- **Cuando** persiste la condición sin cambio de estado,
- **Entonces** el sistema emite **como máximo 1** notificación inicial por incidente hasta que el estado del incidente cambie.

> Meta cuantificable (matriz, RNF-PRD-003): 0 alertas de robo durante caídas de comunicación de sensores; máximo 1 notificación inicial por incidencia hasta que cambie el estado.

### Use Case

- **Name:** Prevención de falsas alarmas por fallos técnicos
- **Primary Actor:** Estudiante / operador
- **Goal:** Evitar falsas alarmas y notificaciones repetidas.
- **Trigger:** El actor inicia la acción relacionada con el requisito.
- **Preconditions:** Existe el contexto operativo y los datos mínimos requeridos.
- **Main Flow:**
  1. El actor inicia la acción.
  2. El sistema valida las condiciones y dependencias disponibles.
  3. El sistema ejecuta el comportamiento requerido.
  4. El sistema presenta o registra el resultado.
- **Alternative Flow:**
  1. Si existe una condición alternativa prevista, el sistema informa el estado y permite continuar por el flujo aplicable.
- **Exception:**
  1. Si una dependencia falla o no puede confirmarse el resultado, el sistema evita registrar un éxito no confirmado y conserva un estado consistente.
- **Postcondition:** El resultado queda reflejado de forma consistente y verificable, o la condición de excepción queda identificada.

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
- **Evidence:** La matriz exige cero alertas de robo durante fallo de sensor/comunicaciones y máximo una notificación inicial por incidente hasta cambio de estado.
- **Need:** Evitar falsas alarmas y notificaciones repetidas.
- **Requirement:** `RNF-PRD-003`

### Forward
- **Design:** pendiente de decisiones de diseño aprobadas.
- **Implementation:** pendiente de planificación.
- **Tests:** derivar casos de prueba a partir de los criterios de aceptación validados.

### Related User Stories
HU-002; HU-004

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

**Estado de validación:** Pendiente. Este documento es un borrador derivado de la información recuperada de la matriz; no representa aprobación formal ni sustituye la revisión contra los archivos fuente completos.

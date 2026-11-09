# RNF-PRD-002 — Oportunidad en alertas de seguridad y cupos

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-002, HU-003 |

## 1. Overview

### Requirement Statement
El sistema debe permitir configurar el intervalo de verificación, cuyo valor inicial será de 30 segundos, y emitir la alerta correspondiente en un máximo de 10 segundos después de alcanzarse el umbral de tres fallos consecutivos, siempre que el servicio requerido esté disponible.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz define intervalo configurable inicial de 30 s y alerta ≤10 s tras tres fallos si el servicio está disponible.

### Need
Recibir alertas oportunas y adaptar la frecuencia de monitoreo.

### Value / Rationale
Permite equilibrar oportunidad de detección y operación del sistema.

## 2. Context

### Business Rule(s)
El umbral de tres fallos está definido por REQ-USR-003.

### Constraint(s)
La medición requiere marcas de tiempo y definición común del evento que inicia el plazo.

### Assumption(s)
La disponibilidad del servicio se excluye explícitamente de la garantía temporal.

### Dependenc(ies)
REQ-USR-003; RNF-PRD-003

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Aclarar si los 30 s son intervalo de sondeo, ventana o valor inicial de configuración; definir medición extremo a extremo.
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
> **Como** estudiante  
> **Quiero** recibir alertas oportunas y adaptar la frecuencia de monitoreo.  
> **Para** permite equilibrar oportunidad de detección y operación del sistema.

### Acceptance Criteria

**Escenario normal — Alerta dentro del plazo tras 3 fallos**
- **Dado** una sesión de monitoreo activa, lector operativo y servicio de notificaciones disponible,
- **Cuando** la bicicleta no se detecta en **tres** comprobaciones consecutivas (umbral de `REQ-USR-003`),
- **Entonces** el sistema inicia el envío de la alerta al estudiante en **≤ 10 segundos** desde que se confirma el tercer fallo.

**Escenario alternativo — Intervalo configurable**
- **Dado** la configuración del sistema,
- **Cuando** un responsable ajusta el intervalo de verificación,
- **Entonces** el valor es configurable y su valor inicial es **30 segundos**, sin modificar la lógica central.

> Meta cuantificable (matriz, RNF-PRD-002): verificación periódica configurable (inicialmente cada 30 s) y envío de alerta al usuario en máximo 10 s tras 3 ausencias consecutivas, siempre que el servicio esté disponible.

### Use Case

- **Name:** Oportunidad en alertas de seguridad y cupos
- **Primary Actor:** Estudiante
- **Goal:** Recibir alertas oportunas y adaptar la frecuencia de monitoreo.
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
- **Evidence:** La matriz define intervalo configurable inicial de 30 s y alerta ≤10 s tras tres fallos si el servicio está disponible.
- **Need:** Recibir alertas oportunas y adaptar la frecuencia de monitoreo.
- **Requirement:** `RNF-PRD-002`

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

**Estado de validación:** Pendiente. Este documento es un borrador derivado de la información recuperada de la matriz; no representa aprobación formal ni sustituye la revisión contra los archivos fuente completos.

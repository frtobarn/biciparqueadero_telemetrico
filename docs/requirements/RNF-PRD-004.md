# RNF-PRD-004 — Continuidad del servicio en horario universitario

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-001, HU-002, HU-003, HU-004, HU-005 |

## 1. Overview

### Requirement Statement
El sistema debe alcanzar una disponibilidad mínima del 99 % durante el horario operativo de los parqueaderos, excluyendo las ventanas de mantenimiento previamente definidas y comunicadas.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz fija disponibilidad ≥99 % en horario operativo y excluye mantenimiento.

### Need
Disponer de las funciones esenciales durante la operación del parqueadero.

### Value / Rationale
Reduce interrupciones del servicio en periodos de uso.

## 2. Context

### Business Rule(s)
Debe existir un horario operativo y ventanas de mantenimiento acordadas.

### Constraint(s)
El cálculo requiere registro de disponibilidad y tiempos de indisponibilidad.

### Assumption(s)
La matriz no define periodo de cálculo, método de monitoreo ni exclusiones adicionales.

### Dependenc(ies)
REQ-USR-001; REQ-USR-002; REQ-USR-006; REQ-USR-007; REQ-USR-008

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Definir periodo de medición (mensual/trimestral), fórmula, componentes críticos y comunicación de mantenimiento.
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
> **Quiero** disponer de las funciones esenciales durante la operación del parqueadero.  
> **Para** reduce interrupciones del servicio en periodos de uso.

### Acceptance Criteria

**Escenario normal — Disponibilidad mínima en horario operativo**
- **Dado** el horario hábil de operación de los biciparqueaderos,
- **Cuando** se mide la disponibilidad del servicio de control de acceso y consulta de cupos a lo largo de ese periodo,
- **Entonces** la disponibilidad es **≥ 99 %**, excluyendo las ventanas de mantenimiento previamente definidas y comunicadas.

**Escenario alternativo — Mantenimiento programado**
- **Dado** una ventana de mantenimiento comunicada,
- **Cuando** el servicio se interrumpe durante esa ventana,
- **Entonces** ese tiempo **no** cuenta contra el objetivo del 99 %.

> Meta cuantificable (matriz, RNF-PRD-004): disponibilidad mínima del 99 % durante el horario hábil de operación, excluyendo mantenimientos programados.

### Use Case

- **Name:** Continuidad del servicio en horario universitario
- **Primary Actor:** Estudiante / operador
- **Goal:** Disponer de las funciones esenciales durante la operación del parqueadero.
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
- **Evidence:** La matriz fija disponibilidad ≥99 % en horario operativo y excluye mantenimiento.
- **Need:** Disponer de las funciones esenciales durante la operación del parqueadero.
- **Requirement:** `RNF-PRD-004`

### Forward
- **Design:** pendiente de decisiones de diseño aprobadas.
- **Implementation:** pendiente de planificación.
- **Tests:** derivar casos de prueba a partir de los criterios de aceptación validados.

### Related User Stories
HU-001; HU-002; HU-003; HU-004; HU-005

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

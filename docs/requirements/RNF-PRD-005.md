# RNF-PRD-005 — Estados comprensibles y operación sin fricción

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-001, HU-002 |

## 1. Overview

### Requirement Statement
El sistema debe presentar estados comprensibles para el usuario y permitir cambiar el destino del día en un máximo de dos interacciones.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz exige estados comprensibles y cambio de destino en máximo dos interacciones.

### Need
Comprender el estado de la bicicleta/parqueadero y corregir el destino sin esfuerzo excesivo.

### Value / Rationale
Reduce errores de uso y fricción de interacción.

## 2. Context

### Business Rule(s)
Debe existir una interfaz de usuario con estados y acción de cambio de destino.

### Constraint(s)
La verificabilidad requiere pruebas de usabilidad con tareas y criterios acordados.

### Assumption(s)
No se define método de evaluación de comprensibilidad ni qué cuenta como interacción.

### Dependenc(ies)
REQ-USR-003; REQ-USR-004; REQ-USR-010

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Definir catálogo de estados, población de prueba, criterio de éxito y tratamiento de confirmaciones.
- ¿Qué evidencia objetiva aceptará el responsable del requisito para aprobar su cumplimiento?

## 3. Priority & Estimation

### Priority model used
**MoSCoW**, tomando como referencia la prioridad consignada en la matriz de requerimientos de usuario. No se ha recalculado mediante una técnica cuantitativa.

### Priority assigned
**Should (Alta)**. Se conserva la clasificación reportada por la matriz. La prioridad deberá revisarse si la validación de fuentes modifica el alcance o las dependencias.

### Estimate (confidence)
**Low — pendiente.** No se asignan puntos ni horas sin una descomposición técnica y estimación del equipo.

## 4. Representations

### User Story
> **Como** estudiante  
> **Quiero** comprender el estado de la bicicleta/parqueadero y corregir el destino sin esfuerzo excesivo.  
> **Para** reduce errores de uso y fricción de interacción.

### Acceptance Criteria

**Escenario normal — Estados legibles**
- **Dado** una sesión de monitoreo,
- **Cuando** el usuario consulta su estado,
- **Entonces** se muestra con etiquetas comprensibles en lenguaje cotidiano: **«En monitoreo», «Posible ausencia detectada», «Error de lectura», «Monitoreo finalizado»**.

**Escenario alternativo — Cambio de destino en ≤ 2 toques**
- **Dado** la recomendación de parqueo del día,
- **Cuando** el usuario quiere cambiar su destino del día,
- **Entonces** puede hacerlo en un **máximo de 2 interacciones (toques)** sin alterar su horario regular.

> Meta cuantificable (matriz, RNF-PRD-005): uso exclusivo de estados legibles («En monitoreo», «Posible ausencia detectada», «Error de lectura», «Monitoreo finalizado») y cambio de destino en máximo 2 toques.

### Use Case

- **Name:** Estados comprensibles y operación sin fricción
- **Primary Actor:** Estudiante
- **Goal:** Comprender el estado de la bicicleta/parqueadero y corregir el destino sin esfuerzo excesivo.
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
- **Evidence:** La matriz exige estados comprensibles y cambio de destino en máximo dos interacciones.
- **Need:** Comprender el estado de la bicicleta/parqueadero y corregir el destino sin esfuerzo excesivo.
- **Requirement:** `RNF-PRD-005`

### Forward
- **Design:** pendiente de decisiones de diseño aprobadas.
- **Implementation:** pendiente de planificación.
- **Tests:** derivar casos de prueba a partir de los criterios de aceptación validados.

### Related User Stories
HU-001; HU-002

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

# RNF-PRD-001 — Agilidad en validación de acceso físico

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-002 |

> **Nota:** la meta de ≤ 1,5 s aplica a la validación de acceso de `REQ-USR-001`, que queda **diferido** para la Entrega Final (ver `ADR-0009`). Este RNF se especifica y conserva como meta de calidad para la iteración donde se implemente el acceso en portería; en esta entrega no se ejercita.

## 1. Overview

### Requirement Statement
El sistema debe completar la validación de acceso en un máximo de 1,5 segundos en al menos el 99 % de las validaciones realizadas bajo las condiciones operativas acordadas.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz establece ≤1,5 s en 99 % de validaciones.

### Need
Obtener una respuesta rápida y predecible en el acceso.

### Value / Rationale
Reduce filas y evita congestión en los puntos de ingreso.

## 2. Context

### Business Rule(s)
Aplica a las validaciones dentro del horario y condiciones operativas definidas.

### Constraint(s)
El cumplimiento depende de la disponibilidad de los componentes que intervienen en la validación.

### Assumption(s)
La matriz no especifica carga concurrente, percentil alternativo ni punto exacto de medición.

### Dependenc(ies)
REQ-USR-001; RNF-PRD-004

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Definir ambiente de prueba, carga, punto inicial/final de medición y tratamiento de fallos externos.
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
> **Como** biciusuario  
> **Quiero** obtener una respuesta rápida y predecible en el acceso.  
> **Para** reduce filas y evita congestión en los puntos de ingreso.

### Acceptance Criteria

**Escenario normal — Validación dentro del umbral**
- **Dado** un punto de control operativo y una bicicleta identificada bajo condiciones operativas acordadas,
- **Cuando** se mide el tiempo entre la presentación de la identificación y la autorización del paso sobre una muestra representativa de validaciones,
- **Entonces** al menos el **99 %** de las validaciones se completan en **≤ 1,5 segundos**.

**Escenario alternativo / excepción — Dependencia no disponible**
- **Dado** que un componente requerido para la validación no está disponible o excede el umbral,
- **Cuando** ocurre la validación,
- **Entonces** el sistema no declara un acceso autorizado sin confirmarlo e informa la condición, sin contabilizar ese evento como validación exitosa dentro del percentil comprometido.

> Meta cuantificable (matriz, RNF-PRD-001): tiempo de respuesta ≤ 1,5 s en el 99 % de las validaciones de acceso, bajo las condiciones operativas acordadas.

### Use Case

- **Name:** Agilidad en validación de acceso físico
- **Primary Actor:** Biciusuario
- **Goal:** Obtener una respuesta rápida y predecible en el acceso.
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
- **Evidence:** La matriz establece ≤1,5 s en 99 % de validaciones.
- **Need:** Obtener una respuesta rápida y predecible en el acceso.
- **Requirement:** `RNF-PRD-001`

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

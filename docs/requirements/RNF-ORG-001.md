# RNF-ORG-001 — Protección de identidad y no rastreo individual

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-001, HU-002, HU-004 |

## 1. Overview

### Requirement Statement
El sistema debe tratar los datos personales conforme a la Ley 1581 de 2012 y las políticas aplicables de la Universidad Nacional de Colombia, minimizando los datos recolectados y evitando conservar imágenes identificables o registros de movimientos de transeúntes; el procesamiento de video, si existe, debe orientarse a estimar ocupación sin retener rostros ni identificar transeúntes.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz exige privacidad, evitar video identificable/rastreo de movimientos, anonimizar horarios y procesar video para ocupación sin retener rostros ni transeúntes.

### Need
Proteger la privacidad de usuarios y terceros.

### Value / Rationale
Reduce exposición de datos y riesgos de tratamiento indebido.

## 2. Context

### Business Rule(s)
El tratamiento debe tener finalidad legítima y base jurídica aplicable.

### Constraint(s)
La implementación debe validarse frente a políticas y revisión institucional aplicables.

### Assumption(s)
La matriz no define arquitectura de video, plazos de retención ni procedimiento institucional de autorización.

### Dependenc(ies)
REQ-USR-003; REQ-USR-005; REQ-USR-009; RNF-ORG-002

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Verificar con responsables institucionales las bases de tratamiento, retención, avisos y evaluación de impacto. No asumir que un ADR ya resolvió el diseño.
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
> **Como** estudiante / comunidad universitaria  
> **Quiero** proteger la privacidad de usuarios y terceros.  
> **Para** reduce exposición de datos y riesgos de tratamiento indebido.

### Acceptance Criteria

**Escenario normal — Conteo sin retención de imágenes identificables**
- **Dado** el procesamiento de ocupación por visión local en el nodo de borde,
- **Cuando** el sistema estima la ocupación de un biciparqueadero,
- **Entonces** solo transmite/almacena la cifra de ocupación y **no retiene** grabaciones, cuadros de video ni datos que permitan identificar rostros o transeúntes (los cuadros se destruyen en el nodo).

**Escenario alternativo — Datos de horario disociados**
- **Dado** que un estudiante registra o sincroniza su horario,
- **Cuando** el sistema lo procesa,
- **Entonces** conserva únicamente los datos mínimos (día, hora, edificio) sin permitir reconstruir el historial de movimientos identificable de una persona.

> Meta cuantificable (matriz, RNF-ORG-001): datos de horarios y rutinas disociados/anonimizados; el conteo visual procesa únicamente disponibilidad de cupos sin retener grabaciones de rostros o transeúntes. Conforme a la Ley 1581 de 2012 (Habeas Data) y políticas de la UNAL.

### Use Case

- **Name:** Protección de identidad y no rastreo individual
- **Primary Actor:** Estudiante / comunidad universitaria
- **Goal:** Proteger la privacidad de usuarios y terceros.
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
- **Evidence:** La matriz exige privacidad, evitar video identificable/rastreo de movimientos, anonimizar horarios y procesar video para ocupación sin retener rostros ni transeúntes.
- **Need:** Proteger la privacidad de usuarios y terceros.
- **Requirement:** `RNF-ORG-001`

### Forward
- **Design:** pendiente de decisiones de diseño aprobadas.
- **Implementation:** pendiente de planificación.
- **Tests:** derivar casos de prueba a partir de los criterios de aceptación validados.

### Related User Stories
HU-001; HU-002; HU-004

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

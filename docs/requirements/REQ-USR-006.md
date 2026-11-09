# REQ-USR-006 — Recomendación de biciparqueadero según próxima clase

> **STUB — Pendiente de especificación.** Prioridad **2 - Alta (Should Have)** según la Matriz de Requerimientos de Usuario (`Requerimientos_Usuario_Bike_Guardian.xlsx`, hoja 1, fila REQ-USR-006). Historia de usuario: `HU-001`. Fuera del alcance de reconciliación de esta iteración (ver `docs/changelog/CL-13`). Debe completarse con la plantilla `docs/templates/Requirement_Template.md` usando la historia y los 3 criterios de aceptación de la matriz antes de su validación formal.

## 1. Overview

### Requirement Statement
El sistema debe recomendar un parqueadero con espacios disponibles que minimice el recorrido peatonal hacia el edificio de la próxima clase, cuando esta ocurra dentro de los siguientes 30 minutos, y debe mostrar la disponibilidad y el tiempo o distancia estimados a pie.

### Type
**Functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz exige recomendación por ruta peatonal, proximidad al edificio de la siguiente clase, ventana de 30 minutos, exclusión de parqueaderos llenos y visualización de disponibilidad y tiempo/distancia.

### Need
Elegir un parqueadero conveniente según el destino académico próximo.

### Value / Rationale
Reduce el tiempo de desplazamiento y evita recomendar parqueaderos llenos.

## 2. Context

### Business Rule(s)
Debe existir un destino académico identificable y datos de disponibilidad de parqueaderos.

### Constraint(s)
La recomendación depende de datos de horario, edificios, rutas y disponibilidad.

### Assumption(s)
La matriz no define cómo resolver empates entre rutas ni qué mostrar cuando no hay clase próxima o no hay parqueaderos disponibles.

### Dependenc(ies)
REQ-USR-002; REQ-USR-008; REQ-USR-009; RNF-ORG-002

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Definir fuente autorizada de rutas peatonales, criterio de desempate y comportamiento sin recomendación viable.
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
> **Quiero** elegir un parqueadero conveniente según el destino académico próximo.  
> **Para** reduce el tiempo de desplazamiento y evita recomendar parqueaderos llenos.

### Acceptance Criteria

**Escenario normal**
- **Dado** que se cumplen las precondiciones del requisito,
- **Cuando** el actor ejecuta la acción prevista,
- **Entonces** el sistema satisface el comportamiento expresado en Requirement Statement.

**Escenario alternativo / excepción**
- **Dado** que se presenta una condición límite, una dependencia no disponible o una entrada inválida relevante,
- **Cuando** el sistema procesa el evento,
- **Entonces** no debe producir un estado contradictorio ni afirmar un resultado que no pueda confirmar; debe aplicar la regla de negocio o informar la condición pendiente de resolución.

> Estos criterios son una base verificable de trabajo. Deben concretarse con valores, estados y resultados observables donde la matriz aún no los define.

### Use Case

- **Name:** Recomendar parqueadero según la próxima clase
- **Primary Actor:** Estudiante
- **Goal:** Elegir un parqueadero conveniente según el destino académico próximo.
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
- **Evidence:** La matriz exige recomendación por ruta peatonal, proximidad al edificio de la siguiente clase, ventana de 30 minutos, exclusión de parqueaderos llenos y visualización de disponibilidad y tiempo/distancia.
- **Need:** Elegir un parqueadero conveniente según el destino académico próximo.
- **Requirement:** `REQ-USR-006`

### Forward
- **Design:** pendiente de decisiones de diseño aprobadas.
- **Implementation:** pendiente de planificación.
- **Tests:** derivar casos de prueba a partir de los criterios de aceptación validados.

### Related User Stories
HU-001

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

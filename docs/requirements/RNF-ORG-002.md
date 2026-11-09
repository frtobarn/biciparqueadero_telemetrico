# RNF-ORG-002 — Acceso restringido a información académica y personal

| | |
|---|---|
| **Status** | Draft (especificado desde la matriz) |
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez |
| **Date** | 2026-11-08 |
| **Linked User Story / AC** | HU-001 |

## 1. Overview

### Requirement Statement
La integración con calendarios debe solicitar únicamente permisos de solo lectura y extraer solo el día, la hora de inicio y el edificio necesarios para las recomendaciones; las credenciales y sesiones de integración deben protegerse mediante mecanismos de acceso temporal y único según la política de seguridad aprobada.

### Type
**Non-functional** — clasificado según el filtro de tecnología perfecta: expresa una capacidad o restricción observable, sin imponer una tecnología concreta.

### Source / Evidence
La matriz especifica permisos mínimos de solo lectura, extracción limitada y protección de credenciales/sesiones con llaves temporales únicas.

### Need
Limitar el acceso a información académica y proteger las credenciales del usuario.

### Value / Rationale
Reduce el impacto de una exposición y evita acceder a datos innecesarios.

## 2. Context

### Business Rule(s)
El usuario autoriza la integración con el calendario.

### Constraint(s)
Depende de las capacidades de autorización de cada proveedor y de la política de seguridad.

### Assumption(s)
“Llaves temporales únicas” requiere definición técnica y no se interpreta aquí como una tecnología concreta.

### Dependenc(ies)
REQ-USR-006; REQ-USR-009; RNF-ORG-001

### Risk(s)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Interpretación incompleta de una condición o criterio de aceptación de la matriz. | Medium | High | Confirmar las preguntas abiertas antes de aprobar e implementar el requisito. |
| Diferencia entre el comportamiento esperado y la operación física del parqueadero. | Medium | High | Validar escenarios normales, alternativos y de excepción con los actores operativos. |

### Open Questions
- Definir alcance exacto de permisos por proveedor, ciclo de vida de tokens, almacenamiento y revocación.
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
> **Quiero** limitar el acceso a información académica y proteger las credenciales del usuario.  
> **Para** reduce el impacto de una exposición y evita acceder a datos innecesarios.

### Acceptance Criteria

**Escenario normal — Permisos de solo lectura y extracción mínima**
- **Dado** que el estudiante conecta su calendario o carga su reporte académico,
- **Cuando** el sistema solicita acceso,
- **Entonces** pide **únicamente permisos de solo lectura** y extrae **solo** día, hora de inicio y edificio, descartando de forma comprobable nombres de materias, calificaciones y docentes.

**Escenario alternativo — Sesión protegida con llave temporal única**
- **Dado** una sesión de integración o custodia,
- **Cuando** el sistema la gestiona,
- **Entonces** la protege con un identificador **único e irrepetible** de vigencia controlada, sin exponer credenciales persistentes.

> Meta cuantificable (matriz, RNF-ORG-002): permisos de calendario estrictamente de solo lectura; descarte comprobable de nombres de materias/profesores; sesión protegida con identificador único e irrepetible.

### Use Case

- **Name:** Acceso restringido a información académica y personal
- **Primary Actor:** Estudiante
- **Goal:** Limitar el acceso a información académica y proteger las credenciales del usuario.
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
- **Evidence:** La matriz especifica permisos mínimos de solo lectura, extracción limitada y protección de credenciales/sesiones con llaves temporales únicas.
- **Need:** Limitar el acceso a información académica y proteger las credenciales del usuario.
- **Requirement:** `RNF-ORG-002`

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

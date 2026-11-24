# Resumen de la Clase y Lista de Tareas

## Resumen de la Clase

La sesión marcó el cierre de la etapa teórica (solo queda pendiente una clase sobre calidad: **verificación y validación**) para pasar a una fase 100% práctica enfocada en entregar un **software funcional** al final del semestre. El criterio de evaluación con mayor peso será el **trabajo colaborativo** y la **trazabilidad en Git**.

### 1. Cómo rastrear y leer el código (Backend)
* **Flujo de rastreo:** Para entender qué hace el backend, se toma la ruta que llama el frontend (ej. `API-Events`) y se sigue la cadena de `import`: **Controlador -> Servicio -> Repositorio -> Entidad/Modelo (tabla o colección) -> Driver -> Base de datos**.
* **Código autoexplicativo:** El código debe estar tan bien nombrado y estructurado (nombres de clases, servicios y comentarios claros) que cualquier integrante del equipo pueda leerlo y explicar qué hace sin necesidad de haberlo escrito.

### 2. División del trabajo y responsabilidades
* Un requerimiento se divide en características, y cada característica en **responsabilidades** (verbos): al menos **quién recibe, quién calcula y quién guarda**.
* **4 pasos obligatorios antes de iniciar cualquier tarea:**
  1. **Inspeccionar** qué existe actualmente en el repositorio (ya tienen un esqueleto o *vertical slice*).
  2. **Identificar** en qué capa/archivo debe ir el nuevo comportamiento.
  3. **Verificar** si eso ya está implementado de alguna forma o si no existe.
  4. **Decidir** exactamente qué se va a cambiar.

### 3. Contratos y Dobles de Pruebas (*Stubs*)
* **Contratos:** Acuerdos entre capas (ej. controlador-servicio o servicio-repositorio) que definen el nombre aproximado del método/ruta, los datos de entrada (ej. JSON, parámetros, significado y restricciones) y la salida esperada. **No se pueden modificar de forma unilateral**; cualquier cambio requiere acuerdo de ambas partes.
* **Dobles de pruebas (*Stubs*):** Para no bloquearse esperando a un compañero, se crea un *stub* (pueden pedirle a la IA que lo genere según el contrato) que simule y devuelva exactamente los datos esperados. Es código temporal que luego se elimina al integrar el trabajo real del compañero; ambos pasos deben quedar registrados en el historial de Git.

### 4. Reglas de Git, Pull Requests (PR) y Revisiones
* **Sin aprobaciones automáticas:** No se valen PRs aprobados sin revisión real. Debe existir iteración y conversación técnica.
* **Tipos de comentarios en PR** (deben llevar la etiqueta en el título del comentario):
  * **Bloqueante (Cambio requerido):** Impide aprobar el PR hasta que se corrija.
  * **Nit** *(transcrito como "Mint", referencia a la práctica de Google)*: Algo mal hecho o poco claro (ej. nombrar una variable `q` en lugar de un nombre descriptivo), pero no tan grave como para bloquear.
  * **Opcional:** Sugerencia de mejora alternativa.
* **Tono y respeto:** Ser directos y técnicos (sin rodeos innecesarios), pero hay **cero tolerancia** a faltas de respeto o discriminación en los comentarios de Git.

### 5. Verificación y Sustentación
* Un sistema se considera **verificado/funcionando** solo si cumple 4 criterios:
  1. **Revisado por alguien.**
  2. **Mergeado.**
  3. **Ejecutable** (compila y levanta sin errores).
  4. **Comportamiento observable claro.**
* **Dinámica de evaluación:** El profesor tomará cualquier PR al azar y llamará al **autor y al revisor** (máximo 2 oportunidades para responder). Si no saben explicar el código, baja la nota del grupo y quien falle deberá asistir a clases adicionales.

---

## Lista Detallada de Tareas por Desarrollar

| Plazo | Tarea | Requisitos y Detalles |
| :--- | :--- | :--- |
| **Máximo próximo Lunes** | **Definir los contratos de implementación** | • Acordar entre compañeros cómo se conectarán las capas (Controlador ↔ Servicio ↔ Repositorio).<br>• Documentar: nombre aproximado, estructura de entrada (JSON/parámetros), significado de cada campo, restricciones y salida esperada.<br>• Adjuntar el contrato en las tarjetas de Jira correspondientes. |
| **Próximo Miércoles (inicio de clase)** | **Unificar ramas en Git** | • Revisar, fusionar y limpiar las ramas existentes.<br>• Debe quedar **una sola rama** por cada repositorio (front, back, etc.). Si llegan con múltiples ramas, el profesor hará el *merge* a su criterio. |
| **Próximo Miércoles** | **Organizar y cargar tareas en Jira** | • Dividir el trabajo en tareas **pequeñas y asignables** (no se valen tareas gigantes).<br>• Cada tarjeta debe cumplir el *Definition of Ready* e incluir obligatoriamente estos **6 elementos**:<br>  1. **Objetivo:** Qué se va a hacer.<br>  2. **Dependencias:** De qué compañero/componente se depende exactamente.<br>  3. **Entrada (Input):** Qué datos recibe o qué capa (front/back) la llama.<br>  4. **Evidencia:** Cómo se demostrará que funciona.<br>  5. **Contrato:** El contrato acordado.<br>  6. **Dos roles:** *Owner* (quien desarrolla) y *Revisor*. |
| **Durante el desarrollo (Próximas clases)** | **Diseño y scripts de Base de Datos** *(acordado por tu equipo)* | • Diseñar la base de datos del proyecto.<br>• Crear **scripts para generar la base de datos desde cero** (buena práctica para facilitar migraciones). |
| **Durante el desarrollo** | **Implementación con *Stubs* e Integración** | • Usar cuentas individuales de Git para que quede clara la trazabilidad de quién hizo qué y cuándo.<br>• Avanzar en paralelo usando un *stub* basado en el contrato (dejar el commit en Git).<br>• Cuando el compañero termine, eliminar el *stub* e integrar el código real (dejar el commit en Git). |
| **Durante el desarrollo** | **Gestión de Pull Requests (PR)** | • Cada PR debe incluir en su descripción: **qué está cambiando**, **evidencia de por qué se hace** y **dueño de la solución**.<br>• El revisor debe dejar comentarios reales clasificados (**Bloqueante**, **Nit** u **Opcional**) antes de aprobar. |
| **Para las sustentaciones** | **Preparar evidencias y defensa de código** | • Tanto el autor como el revisor deben poder responder sobre cualquier PR:<br>  1. Qué **código de respuesta** entrega el servidor al cliente.<br>  2. Qué **contrato** siguieron.<br>  3. En qué **tabla/colección** de la base de datos están escribiendo.<br>  4. Los **4 puntos de verificación** (revisado, mergeado, ejecutable, comportamiento observable). |

---

> **Nota:** La segunda mitad de `p2.csv` y gran parte de `p3.csv` corresponden a charlas informales entre compañeros sobre un proyecto de electrónica/procesador 6502 y anécdotas de trabajo con Django/Docker/WSL, por lo que se omitieron para dejar únicamente lo relevante para tu clase y proyecto.
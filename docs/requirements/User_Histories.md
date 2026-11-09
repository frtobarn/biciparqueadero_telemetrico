# Documento de Historias de Usuario

## Información del Proyecto

| **Nombre del Proyecto** | Telemetría Biciparqueaderos |
|:---|:---|
| **Team / Author(s)** | Team 6 - Sebastian Bernal, Rosario Agudelo, Fabian Tobar, David Miguez, Johan Velasquez|
| **Date** | 12/11/2026 |

## 1. Resumen Ejecutivo y Matriz de Historias

| ID | Título de la Historia | Prioridad | Estimación (Pts) |
| :--- | :--- | :--- | :--- |
| **HU-001** | Recomendar parqueadero según ubicación y horario | Alta | 4 | 
| **HU-002** | Registrar y monitorear bicicleta | Alta | 4 | 
| **HU-003** | Consultar disponibilidad de espacios | Critica | 5 |
| **HU-004** | Gestionar anomalías de acceso | Critica | 5 |
| **HU-005** | Administrar parqueaderos | Alta | 4 |

## HU-001: Recomendar parqueadero según ubicación y horario

#### Información General
* **ID:** `HU-001`
* **Prioridad:** Alta
* **Estimación:** 5
* **Dependencias:** `HU-003`

#### Narrativa
> **Como** estudiante  
> **Quiero** recibir una recomendación de parqueadero según mi próxima clase y la disponibilidad  
> **Para** reducir mi recorrido peatonal y evitar llegar a un parqueadero lleno.

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
* **REQ-USR-006:** Recomendar un parqueadero disponible que minimice el recorrido peatonal hacia el edificio de la próxima clase dentro de la ventana de 30 minutos, mostrando disponibilidad y tiempo o distancia estimados.
* **REQ-USR-007:** Actualizar la recomendación y ofrecer una alternativa si el parqueadero recomendado se llena durante el desplazamiento.
* **REQ-USR-009:** Permitir cargar y actualizar el horario académico mediante las fuentes admitidas, conservando los datos mínimos definidos.
* **REQ-USR-010:** Permitir sobrescribir el destino del día en un máximo de dos interacciones sin alterar el horario regular.

#### Requerimientos No Funcionales (Las restricciones)
* **RNF-ORG-001:** Privacidad y minimización de datos personales.
* **RNF-ORG-002:** Permisos mínimos de calendario y protección de credenciales.
* **RNF-ORG-003:** Tolerancia a conectividad inestable.
* **RNF-PRD-004:** Disponibilidad del servicio en horario operativo.
* **RNF-PRD-005:** Comprensibilidad de estados y facilidad de cambio de destino.

#### El "Caos Sociotécnico" de esta función
> **Condición de carrera por el último espacio disponible.** Dos o más estudiantes pueden recibir una recomendación basada en el mismo último espacio libre y dirigirse simultáneamente al parqueadero. La matriz respalda el escenario de disponibilidad cambiante, pero no define una reserva de espacio. La regla de asignación, reserva o simple recomendación debe decidirse explícitamente antes de prometer exclusividad.

#### Notas Técnicas / Anexos
* **Mockup / Diseño:** Pendiente.
* **API / Backend:** Pendiente de diseño aprobado.

---

## HU-002: Registrar y monitorear bicicleta

#### Información General
* **ID:** `HU-002`
* **Prioridad:** Alta
* **Estimación:** 5
* **Dependencias:** Ninguna

#### Narrativa
> **Como** estudiante o biciusuario  
> **Quiero** registrar mi bicicleta, mantener una estancia de custodia y recibir alertas ante una posible retirada no autorizada  
> **Para** tener constancia de mi ingreso y conocer oportunamente incidentes durante la estancia.

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
* **REQ-USR-001:** _(Diferido — fuera de alcance de la Entrega Final, ver `ADR-0009`.)_ Validar el acceso, iniciar custodia, confirmar el registro y evitar estancias activas simultáneas de una bicicleta en parqueaderos distintos. **En esta entrega, el inicio y cierre de custodia se manejan mediante `REQ-USR-003` y `REQ-USR-004`**; no se implementa el control de acceso en portería.
* **REQ-USR-003:** Alertar ante tres fallos consecutivos dentro del umbral temporal definido, evitando alertas falsas si la bicicleta vuelve a detectarse antes del umbral. Absorbe el **inicio** de la sesión de custodia.
* **REQ-USR-004:** Permitir finalizar la estancia, desactivar alertas, confirmar el cierre y liberar el espacio. Absorbe el **cierre** de la custodia.

#### Requerimientos No Funcionales (Las restricciones)
* **RNF-PRD-001:** Validación de acceso ≤1,5 s en al menos el 99 % de validaciones.
* **RNF-PRD-002:** Intervalo de verificación configurable, inicialmente 30 s, y alerta ≤10 s tras tres fallos si el servicio está disponible.
* **RNF-PRD-003:** Distinguir fallos técnicos de ausencia de bicicleta y limitar notificaciones duplicadas.
* **RNF-ORG-001:** Privacidad y minimización de datos personales.
* **RNF-PRD-004:** Disponibilidad del servicio en horario operativo.

#### El "Caos Sociotécnico" de esta función
> **Desconexión o fallo del lector durante una estancia activa.** La ausencia de una lectura no debe interpretarse automáticamente como retiro no autorizado. El sistema debe diferenciar el fallo técnico del evento físico y evitar notificaciones falsas.

#### Notas Técnicas / Anexos

* **Flujo de funcionamiento:**

```mermaid
  flowchart TD
  A([Inicio]) --> B["1. Registro de la bicicleta"]
  B --> C["2. Inicio del monitoreo"]
  C --> D["3. Verificación periódica"]
  D --> E["¿Se detecta el tag RFID?"]
  E -- Sí --> F["Mantener estado: bicicleta presente"]
  E -- No --> G["Registrar intento fallido"]
  G --> H["¿Se alcanzaron 3 intentos?"]
  H -- No --> D
  H -- Sí --> I["Notificar posible ausencia al usuario"]
  F --> J["¿El usuario solicita salir?"]
  I --> J
  J -- No --> D
  J -- Sí --> K["4. Finalización del monitoreo"]
  K --> L([Fin])
  
    classDef terminal fill:#d5e8d4,stroke:#82b366,color:#000,stroke-width:2px;
    classDef process fill:#dae8fc,stroke:#6c8ebf,color:#000,stroke-width:2px;
    classDef decision fill:#fff2cc,stroke:#d6b656,color:#FFF,stroke-width:2px;
    classDef alert fill:#f8cecc,stroke:#b85450,color:#000,stroke-width:2px;

    class A,L terminal;
    class B,C,D,F,G,K process;
    class E,H,J decision;
    class I alert;
```
---

## HU-003: Consultar disponibilidad de espacios

#### Información General
* **ID:** `HU-003`
* **Prioridad:** Crítica
* **Estimación:** 5
* **Dependencias:** `HU-002`, `HU-004`, `HU-005`

#### Narrativa
> **Como** estudiante u operador  
> **Quiero** consultar una disponibilidad de espacios actualizada y consistente  
> **Para** conocer la capacidad libre de cada parqueadero y tomar decisiones operativas.

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
* **REQ-USR-002:** Mantener actualizado el conteo de espacios disponibles y presentar información consistente entre mapa y lista.

#### Requerimientos No Funcionales (Las restricciones)
* **RNF-PRD-004:** Disponibilidad del servicio en horario operativo.
* **RNF-ORG-003:** Tolerancia a conectividad inestable, en lo que aplique al dato presentado.

#### El "Caos Sociotécnico" de esta función
> **Cambio concurrente de ocupación.** Una entrada o salida puede ocurrir mientras varios usuarios consultan la disponibilidad. El sistema debe evitar mostrar estados contradictorios entre sus representaciones. La política para resolver eventos simultáneos debe definirse en el diseño.

#### Notas Técnicas / Anexos
* **Mockup / Diseño:** Pendiente.
* **API / Backend:** Pendiente.

---

## HU-004: Gestionar anomalías de acceso

#### Información General
* **ID:** `HU-004`
* **Prioridad:** Crítica
* **Estimación:** 5
* **Dependencias:** `HU-003`

#### Narrativa
> **Como** operador o personal de seguridad  
> **Quiero** identificar, registrar y reconciliar anomalías de acceso  
> **Para** mantener la ocupación registrada alineada con la situación física del parqueadero.

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
* **REQ-USR-005:** Detectar y permitir reconciliar salidas sin entrada previa, fallos de lector y reportes del operador.

#### Requerimientos No Funcionales (Las restricciones)
* **RNF-PRD-003:** Distinguir fallos técnicos y ausencia de bicicleta, evitando alertas incorrectas.
* **RNF-ORG-001:** Proteger los datos personales tratados.
* **RNF-PRD-004:** Disponibilidad durante el horario operativo.

#### El "Caos Sociotécnico" de esta función
> **Diferencia entre ocupación física y registro digital.** Una anomalía no resuelta puede propagarse al conteo disponible y afectar recomendaciones. Se requiere un procedimiento operativo y trazabilidad de la reconciliación.

#### Notas Técnicas / Anexos
* **Mockup / Diseño:** Pendiente.
* **API / Backend:** Pendiente.

---

## HU-005: Administrar parqueaderos

#### Información General
* **ID:** `HU-005`
* **Prioridad:** Alta
* **Estimación:** 4
* **Dependencias:** `HU-003`

#### Narrativa
> **Como** administrador  
> **Quiero** registrar, modificar, deshabilitar o eliminar parqueaderos y ajustar sus capacidades  
> **Para** mantener la configuración del sistema alineada con la infraestructura disponible.

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
* **REQ-USR-008:** Administrar parqueaderos y capacidades preservando las bicicletas que permanezcan dentro y excluyendo parqueaderos deshabilitados de las recomendaciones.

#### Requerimientos No Funcionales (Las restricciones)
* **RNF-PRD-004:** Disponibilidad del servicio en horario operativo.
* **RNF-ORG-003:** El alta de parqueaderos no debe degradar la respuesta de las funciones operativas.

#### El "Caos Sociotécnico" de esta función
> **Reducción de capacidad con bicicletas presentes.** El administrador puede intentar reducir la capacidad por debajo de la ocupación actual o deshabilitar un parqueadero que aún contiene bicicletas. El sistema debe preservar las estancias y aplicar una regla explícita de validación o transición.

#### Notas Técnicas / Anexos


---
<!-- 
### US-00X: [Título de la Historia de Usuario X]

#### Información General
* **ID:** `US-00X`
* **Prioridad:** [Alta / Media / Baja]
* **Estimación:** [Puntos / Horas]
* **Dependencias:** [Ninguna / UH-00X]

#### Narrativa
> **Como** [Rol o tipo de usuario]  
> **Quiero** [Acción, funcionalidad o capacidad deseada]  
> **Para** [Beneficio, valor de negocio o motivo]

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
El backend tiene que …:
* **RF1 - Integración …:** El sistema debe ….
* **RF2 - Lógica de …:** El sistema debe calcular …..
* **RF3 - Recomendación…:** El sistema debe ….

#### Requerimientos No Funcionales (Las restricciones)
* **Privacidad …:** Al manejar r….
* **Interoperabilidad…:** La base de datos debe ….

#### El "Caos Sociotécnico" de esta función 
¿Y qué pasa si la app …?

> **Condición de Carrera (Race Condition) en el mundo físico.**
>
> El requerimiento para mitigar esto sería

#### Notas Técnicas / Anexos
* **Mockup / Diseño:** [Enlace a Figma / Wireframe]
* **API / Backend:** [Detalles técnicos de integración]

---
-->
# Documento de Historias de Usuario

## Información del Proyecto

* **Nombre del Proyecto:** Telemetría Biciparqueadero
* **Fecha:** 2026-11-03
* **Autores:** 
- @D1010A1011
- @frtobarn
- @mattsar
- @Riam14
- @sebas2404

---

## 1. Resumen Ejecutivo y Matriz de Historias

| ID | Título de la Historia | Prioridad | Estimación (Pts) |
| :--- | :--- | :--- | :--- |
| **US-001** | Recomendar un lugar disponible | Alta | 5 | 
| **US-002** | Monitorear presencia de bicicleta y alertar ante posible ausencia | Alta | 5 | 
| **US-003** | [Título corto de la HU 3] | Baja | 2 | 

---

## 2. Historias de Usuario

### US-001: Recomendar un Lugar Disponible

#### Información General
* **ID:** `US-001`
* **Prioridad:** Alta 
* **Estimación:** 5
* **Dependencias:** Ninguna

#### Narrativa
> “Como estudiante biciusario de la UNAL con sesión activa en la aplicación, quiero consultar la recomendación del biciparqueadero con cupos disponibles más cercano por ruta peatonal al edificio de mi clase programada dentro de los próximos 30 minutos,para optimizar el tiempo de desplazamiento a pie y asegurar un lugar seguro para mi bicicleta.”

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
El backend tiene que orquestar lo siguiente:
* **RF1 - Integración de Agenda:** El sistema debe permitir cargar el horario del estudiante (ya sea mediante un archivo del SIA, sincronización con Google Calendar, o ingreso manual de los edificios y horas de clase).
* **RF2 - Lógica de Enrutamiento Geográfico:** El sistema debe calcular la distancia (o tiempo a pie) entre las coordenadas de los biciparqueaderos con disponibilidad $> 0$ y las coordenadas del edificio destino.
* **RF3 - Recomendación Proactiva:** El sistema debe generar una alerta o sugerencia en la interfaz (ej. 15 minutos antes de la clase o al detectar ingreso al campus) indicando: "Tu clase es en el 404 (Edificio Takeuchi). El parqueadero de Matemáticas está lleno, dirígete al parqueadero de Biología (Disponibilidad: 3 cupos)."


#### Requerimientos No Funcionales (Las restricciones)
* **Privacidad (Legal):** Al manejar rutinas y horarios de ubicación de los estudiantes, el sistema debe anonimizar los datos de la base de datos para que, si hay una brecha de seguridad, no se pueda rastrear el movimiento físico de una persona específica.
* **Interoperabilidad:** La base de datos debe estar diseñada para poder cruzar el ID del edificio (ej. "Edificio 401 - Ingeniería") con el ID del nodo IoT más cercano.


#### El "Caos Sociotécnico" de esta función
¿Y qué pasa si la app le dice a 5 estudiantes que vayan al mismo parqueadero donde solo queda 1 cupo?

> **Condición de Carrera (Race Condition) en el mundo físico.**
> 
> El requerimiento para mitigar esto sería un **mecanismo de re-enrutamiento en tiempo real.** Si el estudiante va en camino hacia el parqueadero A, y los sensores de la Raspberry detectan que ese último cupo acaba de ser ocupado, la aplicación (vía WebSockets o un polling rápido) debe actualizarse inmediatamente en la pantalla del celular y decirle: "¡Cupo ocupado! Desvío sugerido: Parqueadero de la Biblioteca Central."
---

### US-002: [Monitorear presencia de bicicleta y alertar ante posible ausencia]

#### Información General
* **ID:** `US-002`
* **Prioridad:** Alta
* **Estimación:** 5
* **Dependencias:** Ninguna 

#### Narrativa
> "Como biciusario de la UNAL, quiero recibir una notificación confirmando la presencia de mi cicla en la zona de parqueo y alertas instantáneas en cuanto deje de registrarse, para monitorear su estado y reaccionar de inmediato frente a retiros no autorizados."

#### Requerimientos Funcionales (Lo que el software DEBE hacer)
El backend tiene que orquestar lo siguiente:
* **RF-02:** El sistema debe permitir la lectura del tag RFID instalado en la bicicleta mediante el lector conectado a la Raspberry Pi, cuando esta se encuentre en la zona de cobertura del parqueadero.
* **RF-01:** El sistema debe permitir identificar al estudiante mediante un mecanismo de autenticación antes de asociar una bicicleta a su sesión de parqueadero.
* **RF-03:** El sistema debe asociar el tag RFID leído con el usuario autenticado, creando una sesión de monitoreo de la bicicleta.
* **RF-04:** El sistema debe generar una llave única y temporal para identificar la sesión de monitoreo de la bicicleta.
* **RF-05:** El sistema debe enviar al usuario una confirmación de que su bicicleta ha sido registrada y se encuentra bajo monitoreo, incluyendo la llave temporal o un identificador de sesión, si corresponde.
* **RF-06:** El sistema debe verificar periódicamente la presencia del tag RFID mediante lecturas realizadas por el lector del parqueadero.
* **RF-07:** El sistema debe contabilizar los intentos consecutivos de lectura fallidos del tag RFID durante una sesión activa de monitoreo.
* **RF-08:** El sistema debe generar una alerta cuando el tag RFID no sea detectado durante tres intentos consecutivos de lectura, siempre que la sesión de monitoreo esté activa.
* **RF-09:** El sistema debe notificar al usuario cuando se genere una alerta, indicando que su bicicleta podría haberse movido o que no está siendo detectada por el lector.
* **RF-10:** El sistema debe restablecer el contador de intentos fallidos cuando el tag RFID vuelva a ser detectado durante el monitoreo.
* **RF-11:** El sistema debe permitir que el usuario solicite la finalización de su sesión de monitoreo antes de retirar su bicicleta del parqueadero.
* **RF-12:** El sistema debe detener las verificaciones y desactivar las alertas de movimiento o ausencia una vez que se confirme la finalización de la sesión de monitoreo.
* **RF-13:** El sistema debe notificar al usuario cuando su sesión de monitoreo haya finalizado correctamente.
* **RF-14:** El sistema debe impedir que un mismo tag RFID esté asociado simultáneamente a más de una sesión de monitoreo activa.
* **RF-15:** El sistema debe gestionar los errores de comunicación con el lector RFID y evitar que estos se interpreten automáticamente como un movimiento de la bicicleta.

#### Requerimientos No Funcionales (Las restricciones)
* **RNF-01 Rendimiento:** El sistema debe realizar una verificación de presencia del tag RFID en un intervalo configurable, establecido inicialmente en 30 segundos.
* **RNF-02 Rendimiento:** El sistema debe procesar una lectura RFID recibida en un tiempo máximo de 2 segundos, sin incluir retrasos de comunicación externos.
* **RNF-03 Notificaciones:** El sistema debe enviar las alertas al usuario en un tiempo máximo de 10 segundos después de confirmar tres intentos consecutivos de lectura fallidos, siempre que el servicio de notificaciones esté disponible.
* **RNF-04 Seguridad:** El sistema debe garantizar que cada llave temporal de sesión sea única, impredecible y esté asociada exclusivamente al usuario y a la bicicleta correspondientes.
* **RNF-05 Seguridad:** El sistema debe proteger la información de autenticación, las llaves temporales y los datos personales mediante mecanismos de seguridad apropiados.
* **RNF-06 Seguridad:** El sistema debe utilizar comunicaciones cifradas entre los componentes que intercambian información sensible, como el servidor y la aplicación del usuario.
* **RNF-07 Confiabilidad:** El sistema debe evitar la generación de alertas duplicadas por una misma incidencia mientras esta permanezca activa.
* **RNF-08 Disponibilidad:** El sistema debe estar disponible al menos el 99 % del tiempo durante el horario de funcionamiento del parqueadero, excluyendo mantenimientos programados.
* **RNF-09 Tolerancia a** fallos El sistema debe identificar las interrupciones de comunicación con el lector RFID y registrar el error para evitar que se generen alertas de ausencia injustificadas.
* **RNF-10 Usabilidad:** El sistema debe presentar al usuario el estado de su bicicleta mediante estados comprensibles, como En monitoreo, Posible ausencia detectada, Error de lectura y Monitoreo finalizado.
* **RNF-11 Compatibilidad:** El sistema debe ser compatible con el hardware Raspberry Pi y el lector RFID seleccionados para la implementación.
* **RNF-12 Mantenibilidad:** El intervalo de lectura y el número de intentos fallidos necesarios para generar una alerta deben poder modificarse mediante configuración, sin alterar la lógica central del sistema
* **RNF-13 Escalabilidad:** El sistema debe permitir la incorporación de nuevos lectores RFID y usuarios sin requerir una modificación completa de su arquitectura.
* **RNF-14 Integridad:** El sistema debe mantener la consistencia entre el usuario, el tag RFID y la sesión activa, incluso cuando ocurran errores de comunicación o solicitudes simultáneas.

#### El "Caos Sociotécnico" de esta función
¿Y qué pasa si la app le dice a 5 estudiantes que vayan al mismo parqueadero donde solo queda 1 cupo?
> **Condición de Carrera (Race Condition) en el mundo físico.**
> 
> El requerimiento para mitigar esto sería un mecanismo de re-enrutamiento en tiempo real. Si el estudiante va en camino hacia el parqueadero A, y los sensores de la Raspberry detectan que ese último cupo acaba de ser ocupado, la aplicación (vía WebSockets o un polling rápido) debe actualizarse inmediatamente en la pantalla del celular y decirle: "¡Cupo ocupado! Desvío sugerido: Parqueadero de la Biblioteca Central."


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
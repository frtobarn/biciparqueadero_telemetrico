# ADR-0002: Aplicación web con React y capacidades PWA

Autores:
 - @D1010A1011
 - @frtobarn
 - @mattsar
 - @Riam14
 - @sebas2404

Fecha: 2026-09-14

## Estado

Aceptado

## Contexto

La aplicación debe mostrar la disponibilidad de los bici-parqueaderos, permitir consultar un mapa del campus y recomendar una opción cercana al lugar de la siguiente clase. Debe funcionar principalmente desde el celular y conservar una experiencia útil cuando la conexión sea inestable o se pierda temporalmente.

El equipo ya tiene experiencia con React y necesita dividir el trabajo en componentes que puedan desarrollarse y revisarse de forma independiente. También se prevé integrar un mapa 3D basado en WebGL/OpenGL a través de tecnologías web compatibles con el navegador.

## Decisión

Construimos el frontend de estudiantes con React y lo publicamos como una Progressive Web App (PWA). La aplicación separa la vista de disponibilidad, el estado de monitoreo, el mapa y la lógica de resiliencia para mantener en caché los recursos y mostrar el último estado conocido cuando la red no esté disponible.

El panel administrativo es una interfaz separada y se comunica con las capacidades del backend mediante HTTP; el backend mantiene la fuente autoritativa de los datos. La PWA no reemplaza la validación de una conexión para datos en tiempo real: deberá distinguir entre información actual y datos almacenados localmente, mostrando su antigüedad al usuario. Las políticas concretas de caché, la actualización en segundo plano y el límite de antigüedad de cada dato quedan pendientes de especificación y prueba.

## Alternativas consideradas

- **JavaScript/HTML/CSS sin framework:** ofrece menos dependencias, pero deja en manos del equipo más trabajo para coordinar estado, componentes y actualizaciones del mapa.
- **Vue:** es una alternativa válida, pero el equipo tiene menos experiencia y no aporta una ventaja clara para este proyecto.
- **Aplicación móvil nativa o multiplataforma distribuida como APK:** se descarta para la primera versión porque exige procesos de compilación, distribución e instalación que pueden reducir la adopción.

## Consecuencias

### Positivas

- El equipo puede reutilizar experiencia existente y dividir la interfaz en componentes.
- Se facilita el manejo de estado, actualizaciones de telemetría y filtros del mapa.
- Una PWA reduce la fricción de acceso: el usuario puede abrirla desde el navegador y, si el navegador lo permite, instalarla como aplicación.
- El almacenamiento en caché de recursos y la presentación explícita de la antigüedad del estado pueden mejorar la experiencia durante fallas de conectividad; no se presupone que la PWA encole operaciones de escritura sin conexión.

### Negativas y costos aceptados

- Se agrega una dependencia del ecosistema React y de sus herramientas de compilación.
- La resiliencia requiere diseñar políticas explícitas de caché, caducidad y resolución de estados desactualizados.
- Las capacidades de una PWA dependen del navegador y del sistema operativo; no todos ofrecen el mismo soporte para instalación, notificaciones o ejecución en segundo plano.
- El mapa 3D puede aumentar el consumo de batería y exigir pruebas de rendimiento en teléfonos de gama media y baja.

## Relación con el RFC

El RFC es el documento para discutir el flujo de recomendación y validar si la aplicación resuelve el problema del usuario. Este ADR propone la tecnología y sus límites; no define todavía el diseño visual, el proveedor del mapa ni el contrato final con el backend.

## Criterios de validación

- La aplicación debe cargar los recursos de una vista previamente visitada sin conexión, sin presentar datos almacenados como actuales.
- Debe indicar claramente cuándo la disponibilidad mostrada no es actual.
- Debe actualizar el estado cuando se recupere la conexión sin duplicar datos.
- Debe mantener un rendimiento aceptable en el dispositivo móvil objetivo, incluido el mapa.

## Preguntas abiertas

- ¿Qué librería y proveedor se usarán para el mapa 3D?
- ¿Qué datos se almacenarán en caché y por cuánto tiempo?
- ¿La primera versión requiere notificaciones push o basta con actualización al abrir la app?

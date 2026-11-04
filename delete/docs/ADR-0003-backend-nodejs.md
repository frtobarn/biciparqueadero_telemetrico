# ADR-0003: Backend con Node.js, Fastify y MQTT

Autores:
 - @D1010A1011
 - @frtobarn
 - @mattsar
 - @Riam14
 - @sebas2404

Fecha: 2026-09-28

## Estado

Aceptado

## Contexto

El backend recibirá telemetría de varios nodos edge y atenderá consultas del frontend. Se esperan picos de actividad durante los cambios de clase. El procesamiento de visión corre localmente en Raspberry Pi 3B; el servicio Node.js y el broker se desplegarán en cloud, por lo que esos picos de estudiantes afectan principalmente los servicios cloud. En el edge, el controlador Python y el módulo RFID Node.js comparten recursos limitados y deben evitar trabajo innecesario o bloqueante.

La telemetría combina resultados de visión y lecturas RFID. La entrega de mensajes puede repetirse o interrumpirse por fallas de red, y el backend debe validar datos y proteger la identidad de cada dispositivo. El equipo conoce Node.js y busca separar reglas de negocio de los mecanismos HTTP, MQTT y persistencia.

## Decisión

Implementaremos el backend cloud con Node.js y Fastify. Fastify atenderá las APIs HTTP del frontend y usará esquemas JSON para validar requests y serializar respuestas. La ingesta de los nodos edge usará MQTT mediante un broker; el backend se suscribirá a los tópicos de telemetría. Las reglas de negocio se mantendrán independientes de ambos transportes, siguiendo una organización hexagonal de puertos y adaptadores.

Usaremos QoS 1 para la telemetría: el protocolo permite reentrega, por lo que cada evento tendrá un `messageId` estable para habilitar deduplicación. La persistencia del broker y de sus sesiones deberá configurarse y probarse. Si el broker no está disponible, el edge necesitará reintentos y, para cubrir desconexiones prolongadas, una cola local cuya implementación sigue pendiente. QoS no constituye por sí solo una garantía de no pérdida ni de persistencia de extremo a extremo.

La comunicación por HTTP y MQTT debe protegerse con TLS y la identidad de cada nodo debe validarse antes de aceptar sus observaciones. El `nodeId` debe vincularse con la identidad autenticada; una MAC o un número de serie incluido libremente en el payload no constituye autenticación. JWT de corta duración firmado con una clave individual se mantiene como alternativa de diseño, no como mecanismo aprobado: el formato de credenciales, su provisión, rotación, revocación y el componente que las valida quedan pendientes del diseño de seguridad.

El contrato de telemetría será JSON versionado y normalizará los resultados de los procesos edge. Los campos no disponibles actualmente, como confianza promedio del modelo, temperatura, uso de memoria o antena RFID, solo se incorporarán cuando exista una fuente confiable para medirlos. El adaptador de ingesta podrá convertir los nombres actuales (`nodo_id`, `bicicletas_detectadas`, `tiempo_inferencia_seg`, etc.) al contrato de backend.

## Alternativas consideradas

- **Express:** tiene un ecosistema amplio y es conocido por el equipo, pero se elige Fastify por su validación por esquema integrada, serialización eficiente y menor sobrecarga esperada. No asumimos una mejora porcentual fija: el rendimiento se comparará con una prueba de carga representativa.
- **FastAPI:** ofrece buen rendimiento y encaja con herramientas Python, pero Node.js se alinea con la experiencia del equipo y con el módulo RFID existente.
- **HTTP como único protocolo de ingesta:** es más sencillo de operar inicialmente, pero MQTT ofrece un canal ligero con sesiones y QoS apropiados para telemetría. HTTP se conserva para las APIs de la PWA y puede servir como alternativa de ingesta si las pruebas u operación lo justifican.
- **Procesar directamente la telemetría en controladores de transporte:** es sencillo al inicio, pero acopla reglas de negocio al framework y hace más costoso cambiar HTTP, MQTT o la persistencia.

## Consecuencias

### Positivas

- Fastify permite validar los mensajes contra esquemas y serializar respuestas con una configuración explícita.
- MQTT desacopla productores edge y consumidores cloud, y permite configurar niveles de entrega y sesiones.
- `messageId` permite deduplicar entregas repetidas antes de aplicar efectos en la base de datos.
- La arquitectura hexagonal permite invocar los mismos casos de uso desde HTTP o MQTT.
- La identidad individual por dispositivo facilita revocar una credencial comprometida sin cambiar las de los demás nodos.

### Negativas y costos aceptados

- Se deben operar y monitorear un broker MQTT, sus certificados, almacenamiento persistente, sesiones, límites y actualizaciones.
- QoS 1 implica duplicados posibles y exige idempotencia; QoS 2 tampoco reemplaza una transacción entre broker y base de datos.
- El mecanismo de autenticación de nodos sigue pendiente; cualquier opción basada en JWT requerirá provisión segura, rotación y revocación de claves, además de un validador compatible con el broker.
- Los esquemas JSON y el mapeo entre la salida actual del edge y el contrato cloud deben versionarse y mantenerse compatibles.
- La arquitectura por adaptadores añade estructura inicial y debe mantenerse proporcionada al tamaño del proyecto.
- Node.js no debe ejecutar trabajo intensivo de CPU dentro del Event Loop. Validación de payloads, límites de tamaño y tareas pesadas deben controlarse para no bloquear el servicio.

## Contrato inicial de telemetría

El siguiente ejemplo define una dirección para la versión inicial del contrato, no una salida que el edge ya produzca completa:

```json
{
	"schemaVersion": 1,
	"nodeId": "node_ing_401",
	"observedAt": "2026-10-25T08:15:30Z",
	"messageId": "123e4567-e89b-12d3-a456-426614174000",
	"occupancy": {
		"occupiedCount": 38,
		"cameraHealthy": true
	},
	"rfid": {
		"tagHash": "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
		"readerHealthy": true,
		"detected": false
	}
}
```

El ejemplo es ilustrativo, no un contrato final ni una salida que el edge ya produzca completa. La observación de ocupación usa `occupiedCount`; `availableSpots` se deriva en el dominio a partir de la capacidad configurada. La observación RFID debe distinguir una no detección con lector sano de un fallo técnico. El EPC crudo no forma parte del contrato de aplicación: el cálculo, la sal y la ubicación del proceso que produce `tagHash` siguen abiertos y deben resolverse antes de habilitar la integración. Campos de confianza del modelo, temperatura, memoria y antena no se agregan hasta que exista una fuente confiable.

## Estructura propuesta

```text
bike-guardian-backend/
	src/
		config/
		core/
			domain/
			use-cases/
			ports/
		infrastructure/
			database/
			cache/
			mqtt/
			repositories/
		presentation/
			http/
				routes/
				schemas/
			mqtt/
				handlers/
		shared/
		app.js
```

Los controladores HTTP y los handlers MQTT validan y traducen sus formatos de entrada, y llaman a los mismos casos de uso. Los repositorios implementan los puertos de persistencia; la base inicial seguirá la decisión documentada en ADR-0004.

## Relación con el RFC

El RFC de telemetría describe los flujos de consulta, presencia RFID y disponibilidad. Este ADR registra el stack y los límites de transporte, autenticación, contrato y organización del backend. La selección del proveedor del broker, el tamaño del piloto y las métricas de producción se cerrarán con una prueba de carga y una revisión de infraestructura.

## Criterios de operación

- Probar Fastify con schemas reales y carga representativa; no basar la decisión en cifras genéricas de peticiones por segundo.
- Medir latencia p95/p99, errores, saturación del Event Loop, CPU y memoria bajo los picos acordados.
- Probar reconexión MQTT, persistencia del broker, expiración de sesión, QoS 1, duplicados y recuperación de la cola local del edge.
- Verificar TLS y, una vez seleccionada la estrategia de autenticación, permisos de publicación/suscripción por dispositivo, provisión, rotación y revocación de credenciales.
- Verificar compatibilidad del contrato versionado y deduplicación por `messageId`.

## Preguntas abiertas

- ¿Se usará Mosquitto, EMQX o un broker administrado por el proveedor cloud?
- ¿Qué durabilidad, expiración de sesión y límites de almacenamiento se configurarán en el broker?
- ¿Qué plugin o servicio validará JWT y cómo se provisionarán y revocarán las claves de los nodos?
- ¿Cuál es el pico objetivo de nodos, estudiantes y mensajes por segundo para la prueba de carga?
- ¿Qué almacenamiento local y política de reintento tendrá el edge cuando el broker esté fuera de servicio?
- ¿Qué campos del contrato inicial son obligatorios y cómo se gestionará la evolución de schemaVersion?

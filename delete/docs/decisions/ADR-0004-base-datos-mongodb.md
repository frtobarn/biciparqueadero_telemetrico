# ADR-0004: Persistencia inicial con MongoDB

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

El sistema debe persistir el estado operativo que necesitan los casos de uso: sesiones e incidentes de monitoreo, ocupación vigente, cuentas y bicicletas registradas, además de la clave temporal para deduplicar mensajes MQTT. Las observaciones de telemetría pueden acumularse con rapidez, por lo que su retención debe limitarse al estado y al control de idempotencia definidos por el diseño. Los contratos aún evolucionan, por lo que la validación de documentos e índices debe explicitar las invariantes del dominio y las consultas principales.

También se deben controlar el volumen y la sensibilidad de los datos: las lecturas RFID pueden asociarse a una bicicleta y un estudiante, mientras que los eventos de telemetría se acumulan con el tiempo. El backend adoptado en ADR-0003 usa Fastify y separa persistencia mediante adaptadores.

## Decisión

Usaremos MongoDB como persistencia inicial, con documentos validados en la aplicación y, cuando corresponda, reglas de validación en la base de datos. La implementación de Node.js accederá a MongoDB mediante el driver nativo integrado con Fastify a través de `@fastify/mongodb`; no añadiremos Mongoose en esta etapa. El plugin administrará el cliente y su pool de conexiones durante el ciclo de vida del servidor.

El modelo operativo inicial contempla documentos para sesiones de monitoreo e incidentes, parqueaderos y su ocupación vigente, cuentas, bicicletas registradas y control de idempotencia MQTT. El registro de mensajes procesados se conservará temporalmente con TTL de 24 horas, como propone el diseño de interacción y datos. No se almacenarán cuadros o imágenes ni EPC crudos.

La telemetría cruda y el historial de lecturas RFID no forman parte del modelo de persistencia aprobado en los documentos de diseño actuales. El estado vigente se actualiza en los agregados de dominio; los agregados históricos de ocupación y su retención requieren una decisión posterior si un caso de uso los justifica. La política TTL de 24 horas aplica al registro de deduplicación, no a una colección de telemetría cruda.

Redis podrá evaluarse como caché reemplazable del estado actual, pero no es un componente comprometido para el piloto. MongoDB conserva la fuente persistente y autoritativa; cualquier caché debe poder reconstruirse y no cambiar la semántica del sistema.

Los horarios se incorporarán como copia de lectura solo si las recomendaciones basadas en el siguiente curso se confirman dentro del alcance. Si se autoriza una integración con el sistema académico institucional (SIA), este seguirá siendo la fuente de verdad y los datos se importarán únicamente mediante una API o exportación autorizada; el scraping no se asume permitido.

No se fija una migración obligatoria a SQL. Se reevaluará MongoDB si surgen requisitos transaccionales entre entidades, consultas analíticas relacionales complejas, problemas medidos de rendimiento o costos, o si el dominio y los contratos se estabilizan. Tres meses sin cambios relevantes en el payload serán una señal de madurez, no una razón suficiente por sí sola para migrar.

## Modelo de referencia

Si se confirma el requisito de recomendaciones basadas en el siguiente curso, un horario podría representarse como una lista de clases embebidas. El ejemplo es ilustrativo y no significa que esta colección esté incluida en el modelo inicial:

```json
{
	"_id": "estudiante_123",
	"horario_activo": [
		{
			"dia": "Lunes",
			"inicio": "07:00",
			"fin": "09:00",
			"edificio": "401 - Ingenieria"
		},
		{
			"dia": "Lunes",
			"inicio": "14:00",
			"fin": "16:00",
			"edificio": "404 - CyT"
		}
	],
	"actualizado_en": "2026-09-28T15:55:29Z"
}
```

El identificador del ejemplo es interno; no se deben almacenar nombres, credenciales u otros datos personales si no son necesarios. Los documentos embebidos tendrán límites de tamaño y validación para evitar crecimiento sin control.

## Alternativas consideradas

- **Base de datos relacional SQL desde el inicio:** ofrece integridad referencial y consultas relacionales maduras, pero impone más estructura mientras evolucionan los modelos. Se reconsiderará si aparecen necesidades relacionales o transaccionales concretas.
- **Guardar datos en archivos o una base local:** sería sencillo para una demostración pequeña, pero no ofrece consulta centralizada ni operación adecuada para varios nodos y usuarios.
- **Mongoose:** ofrece esquemas y validación de objetos a través de un ODM, pero agrega una capa adicional. Para el modelo inicial se prefieren el driver nativo y los esquemas JSON de Fastify; se evaluará Mongoose si la validación y el mapeo pasan a ser complejos.
- **Acceso directo al driver desde cada controlador:** se descarta porque acopla HTTP/MQTT a la persistencia y complica pruebas y cambios de base de datos. El acceso se mantendrá detrás de repositorios/adaptadores.

## Consecuencias

### Positivas

- Los documentos permiten representar los agregados de dominio y evolucionar sus estructuras con validación explícita, sin imponer una cantidad fija de elementos relacionados.
- La separación entre datos de dominio y el registro temporal de idempotencia permite aplicar retención explícita al estado técnico sin implicar que se conservará telemetría cruda.
- La integración de Fastify con el driver nativo permite reutilizar el cliente y su pool en el proceso del backend.
- Separar colecciones por propiedad de dominio y la colección técnica de deduplicación hace explícitas sus responsabilidades y políticas de retención.

### Negativas y costos aceptados

- La flexibilidad del esquema puede ocultar inconsistencias; se requieren validación, versionado e índices definidos por patrones de consulta.
- Si se incorporan horarios como copia de lectura, deberán actualizarse cuando cambie la fuente institucional y mostrarse con su fecha de sincronización.
- La integración con el SIA depende de autorización, formato y disponibilidad de una API o exportación; no se garantiza acceso.
- MongoDB TTL elimina documentos de forma eventual, no como una operación puntual. Se debe validar soporte y comportamiento en la versión y el proveedor seleccionados.
- Si se aprueban históricos o agregados analíticos en el futuro, requerirán revisión de privacidad, necesidad, acceso y costo.
- Las consultas cruzadas complejas pueden ser menos directas que en SQL; migrar más adelante implicaría transformar datos y revisar el backend.
- Se deben presupuestar almacenamiento, copias de seguridad, monitoreo, caché opcional y recuperación ante fallos.

## Retención y agregación

- **Estado actual:** se podrá guardar en Redis como caché reemplazable; MongoDB seguirá como fuente persistente.
- **Mensajes procesados:** colección de idempotencia con TTL objetivo de 24 horas, según el diseño de interacción y datos. TTL es eventual y no garantiza eliminación en un instante exacto.
- **Telemetría cruda e históricos:** no se incluyen en la persistencia base aprobada. Cualquier historial o agregado analítico requiere definir propósito, granularidad, acceso, retención y costo antes de implementarse.
- **Datos de horarios:** fuera del modelo inicial hasta confirmar el alcance de recomendaciones; si se incorporan, serán una copia de lectura con origen y fecha de actualización trazables.

## Relación con el RFC

El RFC describe las consultas de disponibilidad, recomendaciones y presencia RFID. Este ADR concreta la persistencia inicial y las políticas de datos. El diseño detallado de colecciones, índices, frecuencia de agregación y conexión autorizada al SIA se verificará en la implementación y el piloto.

## Criterios de operación y reevaluación

- Definir y probar validadores, índices y consultas principales con datos representativos.
- Verificar lecturas concurrentes, ingestión MQTT, deduplicación por `messageId` y recuperación desde copias de seguridad.
- Confirmar soporte y comportamiento de TTL en la versión/proveedor de MongoDB; medir retraso real de eliminación del registro de deduplicación.
- Probar que el reclamo de `messageId` sea atómico e idempotente y que el TTL se aplique a los mensajes procesados según el comportamiento eventual de MongoDB.
- Revisar una migración a SQL si los contratos permanecen estables por al menos tres meses y además se evidencia una necesidad transaccional, analítica, operativa o económica que MongoDB no resuelva adecuadamente.
- No migrar si MongoDB continúa satisfaciendo las consultas y requisitos a un costo y complejidad aceptables.

## Preguntas abiertas

- ¿Existe una vía autorizada para obtener los horarios del SIA y con qué frecuencia se actualizaría la copia?
- ¿Qué proveedor y versión de MongoDB se usarán y qué comportamiento de TTL ofrecen?
- ¿Qué necesidad verificable justificaría persistir históricos o agregados de ocupación y con qué política de retención?
- ¿Redis se incluirá en el piloto o se servirá inicialmente el estado actual desde MongoDB?
- ¿Qué objetivos medidos (latencia, costo o complejidad analítica) dispararían una reevaluación de SQL?

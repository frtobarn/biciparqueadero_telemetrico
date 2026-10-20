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

El sistema almacenará telemetría de los nodos, disponibilidad histórica y datos necesarios para las recomendaciones. Durante el piloto todavía pueden cambiar los campos de telemetría y la forma de representar los horarios. El número de clases por estudiante es variable y los documentos JSON del edge encajan de forma natural con un modelo documental.

También se deben controlar el volumen y la sensibilidad de los datos: las lecturas RFID pueden asociarse a una bicicleta y un estudiante, mientras que los eventos de telemetría se acumulan con el tiempo. El backend adoptado en ADR-0003 usa Fastify y separa persistencia mediante adaptadores.

## Decisión

Usaremos MongoDB como persistencia inicial, con documentos validados en la aplicación y, cuando corresponda, reglas de validación en la base de datos. La implementación de Node.js accederá a MongoDB mediante el driver nativo integrado con Fastify a través de `@fastify/mongodb`; no añadiremos Mongoose en esta etapa. El plugin administrará el cliente y su pool de conexiones durante el ciclo de vida del servidor.

Los horarios se guardarán como una copia de lectura flexible, con clases embebidas en el documento de horario del estudiante. El sistema académico institucional (SIA), si se autoriza una integración, seguirá siendo la fuente de verdad. Solo se importarán datos mediante una API o exportación expresamente autorizada; el scraping no se asume permitido. Se conservarán únicamente los datos necesarios para generar recomendaciones.

La telemetría cruda se almacenará en una colección Time Series cuando la versión y el servicio MongoDB elegidos soporten las capacidades requeridas. La retención inicial será de 30 días; podrá ampliarse hasta 45 días si las necesidades de diagnóstico lo justifican. La expiración automática es asíncrona y no debe tratarse como borrado a una hora exacta. Los agregados diarios de ocupación se guardarán en colecciones estándar para análisis histórico de largo plazo, sujetos a revisión de utilidad, privacidad y costo.

Redis podrá usarse como caché del estado actual que consulta la PWA; MongoDB conservará la persistencia durable. Redis no será fuente de verdad y su adopción operativa queda condicionada a la arquitectura y presupuesto de despliegue.

No se fija una migración obligatoria a SQL. Se reevaluará MongoDB si surgen requisitos transaccionales entre entidades, consultas analíticas relacionales complejas, problemas medidos de rendimiento o costos, o si el dominio y los contratos se estabilizan. Tres meses sin cambios relevantes en el payload serán una señal de madurez, no una razón suficiente por sí sola para migrar.

## Modelo de referencia

Un horario puede representarse como una lista de clases embebidas, sin reservar una cantidad fija de espacios:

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

- Los documentos flexibles permiten evolucionar los horarios y la telemetría sin reservar columnas para cantidades variables.
- Los documentos Time Series se ajustan a consultas por nodo y rango de tiempo.
- La integración de Fastify con el driver nativo permite reutilizar el cliente y su pool en el proceso del backend.
- Separar colecciones crudas, agregados y caché hace explícitas sus finalidades y políticas de retención.

### Negativas y costos aceptados

- La flexibilidad del esquema puede ocultar inconsistencias; se requieren validación, versionado e índices definidos por patrones de consulta.
- La desnormalización de horarios introduce copias que deben actualizarse cuando cambie la fuente institucional y mostrarse como datos sincronizados a una hora determinada.
- La integración con el SIA depende de autorización, formato y disponibilidad de una API o exportación; no se garantiza acceso.
- MongoDB TTL elimina documentos de forma eventual, no como una operación puntual. Se debe validar soporte y comportamiento en la versión y el proveedor seleccionados.
- Los agregados de largo plazo también acumulan datos y requieren revisión periódica de privacidad, necesidad y costo.
- Las consultas cruzadas complejas pueden ser menos directas que en SQL; migrar más adelante implicaría transformar datos y revisar el backend.
- Se deben presupuestar almacenamiento, copias de seguridad, monitoreo, caché opcional y recuperación ante fallos.

## Retención y agregación

- **Estado actual:** se podrá guardar en Redis como caché reemplazable; MongoDB seguirá como fuente persistente.
- **Telemetría cruda:** colección Time Series con retención objetivo de 30 días y máximo inicial de 45 días; la configuración de expiración y su comportamiento se probarán con el despliegue elegido.
- **Agregados diarios:** una tarea programada idempotente resumirá ocupación por nodo/parqueadero y franja de tiempo. Se conservarán a largo plazo mientras exista una necesidad analítica y una base legítima para hacerlo.
- **Datos de horarios:** copia de lectura vinculada a su origen y fecha de actualización; la sincronización debe poder repetirse sin duplicar clases.

## Relación con el RFC

El RFC describe las consultas de disponibilidad, recomendaciones y presencia RFID. Este ADR concreta la persistencia inicial y las políticas de datos. El diseño detallado de colecciones, índices, frecuencia de agregación y conexión autorizada al SIA se verificará en la implementación y el piloto.

## Criterios de operación y reevaluación

- Definir y probar validadores, índices y consultas principales con datos representativos.
- Verificar lecturas concurrentes, ingestión MQTT, deduplicación por `messageId` y recuperación desde copias de seguridad.
- Confirmar soporte de Time Series y expiración en la versión/proveedor de MongoDB; medir retraso real de eliminación y almacenamiento.
- Probar que los agregados diarios sean idempotentes y que no dupliquen datos tras reintentos.
- Revisar una migración a SQL si los contratos permanecen estables por al menos tres meses y además se evidencia una necesidad transaccional, analítica, operativa o económica que MongoDB no resuelva adecuadamente.
- No migrar si MongoDB continúa satisfaciendo las consultas y requisitos a un costo y complejidad aceptables.

## Preguntas abiertas

- ¿Existe una vía autorizada para obtener los horarios del SIA y con qué frecuencia se actualizaría la copia?
- ¿Qué proveedor y versión de MongoDB se usarán, y qué capacidades de Time Series y retención ofrece?
- ¿Qué franja y granularidad necesitan los agregados diarios y quién los consumirá?
- ¿Redis se incluirá en el piloto o se servirá inicialmente el estado actual desde MongoDB?
- ¿Qué objetivos medidos (latencia, costo o complejidad analítica) dispararían una reevaluación de SQL?

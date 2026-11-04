# ADR-0006: Lectura RFID puntual en el nodo edge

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

En la revisión del proyecto se identificó que, además de conocer la disponibilidad del parqueadero, el usuario quiere consultar si su bicicleta etiquetada fue detectada recientemente. Para complementar la visión por computador se integró un lector UHF RFID Nordic ID Stix al nodo Raspberry Pi 3B.

El módulo `bike-guardian-rfid` usa Node.js y el SDK `@nordicid/nurapi`, se conecta al lector por `/dev/ttyACM0` y realiza operaciones puntuales. La prueba actual confirma que el lector puede inventariar varias etiquetas, devolver sus EPC, RSSI y timestamp, y escribir un EPC. El lector debe liberarse al terminar para evitar mantener ocupado el puerto serial.

## Decisión

Usaremos el módulo Node.js `rfid_manager.js` como servicio CLI de una sola operación, invocado por demanda desde el controlador del edge. Para consultar presencia se utilizará `--read [DURACION_MS] [POTENCIA_DBM]`; la salida exitosa será un objeto JSON por `stdout` con `node`, `power_dbm`, `duration_ms`, `count` y `tags` (EPC, RSSI y timestamp). Los valores predeterminados son 1500 ms y 20 dBm.

Las operaciones `--write` y `--scan-write` quedan para registrar o cambiar EPC, no para las consultas normales. `--scan-write` selecciona la etiqueta con el RSSI más fuerte antes de escribir. La aceptación cubre la integración y lectura básica probadas en el nodo; no declara implementada ni validada una garantía antirrobo o la correlación automática entre etiqueta, bicicleta y detección visual.

La salida con EPC descrita aquí es una interfaz local entre el lector y el software del nodo, no el contrato de telemetría hacia el backend. Antes de publicar o persistir una asociación, el adaptador deberá producir la representación acordada (`tagHash`) y evitar que el EPC crudo llegue a los servicios cloud, a los registros de aplicación o a la PWA. El algoritmo, la sal o clave y el punto exacto donde se calcula el valor siguen pendientes; un hash sin una estrategia de clave definida no se considera por sí solo anonimización ni control contra suplantación.

## Alternativas consideradas

- **Usar solo visión por computador:** permite estimar ocupación, pero no identifica una etiqueta individual asociada a la bicicleta del usuario.
- **Procesar las imágenes en la nube para identificar bicicletas:** incrementaría el envío de datos personales y no resolvería por sí solo la identificación inequívoca de una bicicleta.
- **Usar etiquetas BLE o GPS:** podrían permitir otras formas de ubicación individual, pero agregan costo, batería y mantenimiento; no se eligieron para la integración actual.
- **Mantener el lector conectado en un proceso permanente:** podría reducir el tiempo de inicio por lectura, pero mantiene ocupado el puerto y consume recursos aun cuando no se consulta. Se elige la operación puntual con desconexión explícita.

## Consecuencias

### Positivas

- La lectura local aporta una señal que el backend y la PWA podrán exponer cuando se complete y valide la integración de telemetría y sesiones.
- La lectura puntual mantiene el proceso simple y libera el lector y el puerto serial al finalizar.
- La salida JSON facilita el consumo desde el controlador y la integración futura con backend y PWA.
- El tiempo de escaneo y la potencia se pueden ajustar para probar cobertura y duración.

### Negativas y costos aceptados

- Se agregan lector, etiquetas, cableado, montaje, permisos de puerto serial y dependencias Node.js que deben instalarse y mantenerse.
- La lectura puede tardar hasta la ventana de escaneo configurada y fallar por cobertura, orientación, interferencia, presencia de metal o desconexión del lector.
- El RSSI no es una medición precisa de distancia. En `--read` se reportan etiquetas observadas; no se selecciona automáticamente una etiqueta por cercanía ni se correlaciona con una caja de visión.
- El EPC es un identificador legible y reescribible, no un secreto ni una credencial resistente a clonación. La función aporta una señal básica de presencia, no protección antirrobo de alta seguridad.
- Cambiar un EPC puede romper la asociación con la bicicleta. Las operaciones de escritura deben limitarse a registro autorizado y confirmarse antes de aplicarse.
- La estimación presupuestal debe incluir lector, etiquetas, accesorios, instalación y reposición; se completará con cotizaciones para el piloto.

## Relación con el RFC

El RFC de telemetría y consulta de seguridad describe la experiencia de usuario propuesta, los flujos de datos y las validaciones pendientes. Este ADR registra la decisión de integrar el lector y usar lecturas puntuales como fuente de telemetría. No define todavía el esquema de persistencia, la asociación de cuentas con EPC ni la lógica de correlación RFID-visión.

## Criterios de operación y seguimiento

- Registrar porcentaje de lecturas exitosas, latencia y errores por nodo.
- Validar detección de etiquetas conocidas en la instalación real y en condiciones variadas.
- Separar en la API y la PWA "etiqueta no detectada" de "error de lectura" y mostrar la hora de la última lectura.
- Autenticar la telemetría y restringir el acceso a las asociaciones entre EPC, bicicleta y usuario.
- Establecer una frecuencia de lectura que no bloquee otras operaciones del edge ni mantenga el puerto ocupado innecesariamente.

## Preguntas abiertas

- ¿Cómo se registrará y verificará la asociación entre un EPC y una bicicleta?
- ¿Qué cobertura y tipo de etiqueta se validarán en los cuadros de bicicleta del campus?
- ¿La consulta será manual, periódica o activada por eventos de la cámara?
- ¿Cómo se resolverá la correlación cuando haya varias etiquetas y bicicletas dentro del rango?
- Si un requisito futuro justifica persistir datos derivados de lectura, ¿qué información se conservará, durante cuánto tiempo y quién podrá consultarla? El diseño actual no incluye historial persistido de lecturas RFID.
- ¿Qué potencia y frecuencia de operación están permitidas y son adecuadas para la instalación local?

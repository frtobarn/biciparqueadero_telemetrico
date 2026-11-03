# ADR-0001: Procesamiento de visión en nodos edge con Raspberry Pi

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

BikeGuardian necesita medir la ocupación de los bici-parqueaderos sin transmitir imágenes a la nube. Ya contamos con nodos basados en Raspberry Pi 3B y cámaras USB, y existe una implementación funcional que captura un frame, ejecuta inferencia local con un modelo MobileNetV2 SSD cuantizado mediante LiteRT y produce un payload JSON.

La Raspberry Pi tiene recursos limitados, por lo que el procesamiento debe ser liviano y estable. El nodo debe identificar bicicletas y personas, aplicar una región de interés (ROI) y enviar únicamente telemetría, no imágenes. La solución también debe seguir funcionando de manera independiente cuando otros nodos fallen.

## Decisión

Usaremos Raspberry Pi 3B como hardware de los nodos edge, con Raspberry Pi OS Lite de 64 bits, cámara USB y LiteRT para ejecutar el modelo MobileNetV2 SSD cuantizado en el dispositivo. Cada nodo publicará telemetría JSON con su identificador, timestamp, estado de ocupación, detecciones y tiempo de inferencia.

El nodo conservará el procesamiento de imágenes en memoria y no enviará frames a la nube. El estado actual de la decisión es aceptado porque ya existe hardware disponible y una prueba funcional de captura e inferencia.

## Alternativas consideradas

- **Procesar las imágenes en la nube:** se descarta inicialmente porque aumenta el consumo de red, la latencia y el riesgo de exponer imágenes de los usuarios.
- **Usar una computadora o servidor central en el campus:** se descarta porque introduce un punto único de falla y requiere transportar los videos desde cada parqueadero.
- **Usar hardware edge más potente:** sería técnicamente viable, pero aumenta el costo de compra, mantenimiento y consumo eléctrico sin ser necesario para el prototipo actual.
- **Usar otro motor de inferencia:** LiteRT se mantiene porque el modelo cuantizado y la integración actual ya funcionan en ARM64 con recursos limitados.

## Consecuencias

### Positivas

- Se protege mejor la privacidad al transmitir solo datos agregados.
- La inferencia puede continuar aunque la conexión con la nube sea intermitente.
- Cada parqueadero queda desacoplado y puede escalarse agregando nodos.
- Se aprovecha hardware ya disponible y cámaras USB recicladas.

### Negativas y costos aceptados

- La capacidad de procesamiento, memoria y almacenamiento es limitada.
- Será necesario mantener imágenes del sistema, dependencias, modelo y configuración en varios dispositivos.
- El sistema debe resolver reintentos y almacenamiento temporal cuando no haya red.
- La estimación preliminar debe incluir, por nodo, Raspberry Pi 3B, cámara USB, fuente de alimentación, carcasa, almacenamiento y accesorios de red. El costo final dependerá de precios y disponibilidad.
- La detección puede producir falsos positivos si la cámara cambia de posición, iluminación o ángulo.

## Relación con el RFC

El RFC describe el problema general de disponibilidad y privacidad. Este ADR formaliza la decisión de dónde ocurre la captura y la inferencia. Las mejoras de cola local, filtrado temporal y ejecución como servicio quedan como trabajo posterior, no como parte de la decisión base.

## Preguntas abiertas

- ¿Qué protocolo y mecanismo de autenticación usará el nodo para enviar el payload?
- ¿Cuánto tiempo se conservarán localmente los payloads cuando no haya conexión?
- ¿Qué procedimiento se usará para actualizar remotamente el modelo y el software?
- ¿Qué umbral de disponibilidad y precisión se exigirá antes de desplegar más nodos?

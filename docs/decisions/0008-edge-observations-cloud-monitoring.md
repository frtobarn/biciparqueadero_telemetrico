# ADR-0008: Observaciones en el borde y monitoreo administrado por la nube

Autores:
- Equipo G4IS (Team 6)

Fecha: 2026-11-04

## Estado

Propuesto

## Contexto

BikeGuardian combina captura y procesamiento de datos en nodos de parqueadero con casos de uso centralizados para disponibilidad y monitoreo RFID. Los nodos tienen recursos y conectividad limitados; además, las imágenes no deben salir del dispositivo. El backend debe atender las interfaces, mantener el estado de las sesiones y aplicar reglas uniformes aunque haya varios nodos.

Los documentos de arquitectura e interacción distinguen la ocupación estimada, una detección RFID con lector operativo y una falla técnica del lector. MQTT con QoS 1 puede entregar mensajes duplicados, mientras que la política de almacenamiento local durante desconexiones y la coordinación atómica entre deduplicación y persistencia siguen pendientes.

## Decisión

El nodo de borde adquiere RFID, procesa imágenes localmente y publica observaciones versionadas por MQTT; no publica cuadros ni videos. El backend es propietario del estado de monitoreo, las reglas de ausencia y alertas, y la disponibilidad persistida. La ingesta valida y deduplica cada `messageId` antes de dirigir el resultado al componente de dominio correspondiente.

Para el monitoreo, solo las no detecciones con lector sano incrementan `consecutiveMisses`; al tercer fallo consecutivo se registra un posible incidente y se solicita una alerta una sola vez. Una detección reinicia el contador y cierra el incidente abierto. Un fallo técnico del lector establece `READ_ERROR` sin incrementar el contador. Para disponibilidad, el backend persiste `currentOccupied` y deriva `availableSpots = max(0, maxCapacity - currentOccupied)`; un fallo de cámara o nodo se representa como error de lectura, no como una ocupación válida.

El proveedor cloud, la autenticación del nodo, la transformación del EPC a `tagHash`, la cola local y las garantías transaccionales no quedan decididos por este ADR.

## Alternativas consideradas

- **Procesar imágenes y reglas de monitoreo en la nube:** descartada para imágenes por privacidad y consumo de red; centralizar reglas de sesión en el backend mantiene un estado autoritativo común.
- **Mantener el estado de sesión exclusivamente en el nodo:** descartada porque dificulta su consulta desde las interfaces y la aplicación uniforme de reglas entre nodos.
- **Hacer que el edge envíe cada detección directamente a las interfaces:** descartada porque acopla los clientes a los dispositivos y omite la validación, persistencia e idempotencia centralizadas.

## Consecuencias

### Positivas

- Los datos visuales permanecen en el nodo y el backend recibe observaciones compactas.
- La lógica de sesión y disponibilidad tiene un propietario central y es independiente del hardware de captura.
- La separación de resultados permite que un fallo técnico no se confunda con una ausencia de bicicleta.

### Negativas y costos aceptados

- Una interrupción de conectividad puede dejar desactualizado el estado visto por las interfaces; este ADR no promete almacenamiento local duradero ni recuperación sin pérdida.
- MQTT QoS 1 exige deduplicación. La atomicidad entre reclamar `messageId` y guardar el efecto de dominio debe diseñarse y probarse por separado.
- Cambios del contrato de observación requieren compatibilidad entre software de borde e ingesta y una política de versionado.
- La identificación segura de la etiqueta requiere resolver cómo y dónde se calcula `tagHash`, además de su gestión de sal o clave.

<!--
NOTA (CL-04): Este ADR se trajo desde el respaldo histórico `delete/docs/decisions/ADR-0008-edge-observations-cloud-monitoring.md`
y se renombró a `0008-...md` (sin prefijo `ADR-`) para coincidir con la convención de los ADR 0001-0007 del set activo.
El contenido de fondo se conserva sin cambios (es el ADR que registra la Decisión A del Entregable 1 de diseño).
-->

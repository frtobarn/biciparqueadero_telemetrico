# ADR-0005: Infraestructura cloud para despliegue y operación

Autores:
 - @D1010A1011
 - @frtobarn
 - @mattsar
 - @Riam14
 - @sebas2404

Fecha: 2026-09-14

## Estado

Propuesto

## Contexto

El sistema tendrá nodos edge distribuidos, un backend, una base de datos y una aplicación web. Necesitamos desplegar estos componentes de forma repetible, parametrizar ambientes y contar con servicios de red, seguridad, almacenamiento, observabilidad y copias de seguridad.

Se considera usar un proveedor cloud y aprovechar servicios especializados dentro de un mismo ecosistema. AWS, Oracle Cloud Infrastructure (OCI) y Google Cloud Platform (GCP) son opciones posibles, pero todavía no se ha seleccionado un proveedor ni se han comparado costos, regiones, cuotas y servicios equivalentes.

## Decisión

Proponemos desplegar el backend, la base de datos y los servicios de apoyo en una infraestructura cloud administrada, usando infraestructura parametrizada y ambientes separados para desarrollo, pruebas y producción. La primera versión debe mantener el procesamiento de imágenes en los nodos edge; la nube recibirá telemetría y datos de aplicación, no videos completos.

El proveedor definitivo queda abierto entre AWS, OCI y GCP hasta comparar costo total, servicios requeridos, facilidad de operación, región disponible y experiencia del equipo.

## Alternativas consideradas

- **Ejecutar todo en servidores propios o en la universidad:** puede reducir el costo mensual directo, pero aumenta la carga de instalación, disponibilidad, seguridad física, mantenimiento y escalamiento.
- **Elegir AWS sin comparación:** ofrece un ecosistema amplio, pero tomar la decisión sin una estimación de costos y necesidades puede generar dependencia o gastos innecesarios.
- **Elegir OCI o GCP sin comparación:** pueden ser buenas opciones, pero deben evaluarse con los mismos criterios y no solo por disponibilidad de un servicio aislado.
- **Usar una plataforma local para todo el prototipo:** simplifica el arranque, pero dificulta probar desde temprano la operación distribuida y el despliegue repetible.

## Consecuencias

### Positivas

- Se pueden separar ambientes y parametrizar recursos sin cambiar el código de la aplicación.
- Los servicios administrados reducen trabajo operativo en redes, certificados, respaldos y monitoreo.
- La infraestructura puede crecer gradualmente según el número de nodos y usuarios.
- Se habilitan prácticas de despliegue automatizado, control de acceso y observabilidad desde etapas tempranas.

### Negativas y costos aceptados

- Existe un costo recurrente por cómputo, base de datos, almacenamiento, transferencia y monitoreo.
- Se introduce dependencia de un proveedor y posibles costos de migración.
- Una configuración incorrecta puede exponer datos o generar facturas inesperadas.
- El equipo debe aprender y mantener permisos, secretos, redes, respaldos y procedimientos de recuperación.
- La conectividad entre el campus, los nodos y la nube puede afectar la frescura de la disponibilidad; el sistema debe tolerar desconexiones.

## Relación con el RFC

El RFC debe comparar proveedores y proponer la arquitectura de despliegue, los límites de costo, los requisitos de seguridad y el plan de operación. Este ADR fija la dirección cloud, pero deja abierta la selección del proveedor hasta completar esa evaluación.

## Criterios para aceptar la propuesta

- Comparación de costo mensual y de crecimiento para AWS, OCI y GCP.
- Diagrama de componentes, flujos de red y límites de confianza.
- Despliegue reproducible desde configuración versionada.
- Registro de métricas, logs, alertas, copias de seguridad y procedimiento de recuperación.
- Presupuesto y alertas de gasto configurados antes de producción.

## Preguntas abiertas

- ¿Qué proveedor ofrece la mejor combinación de costo, región y experiencia del equipo?
- ¿Se usará una máquina virtual, contenedores, serverless o una combinación?
- ¿Qué datos requieren cifrado, control de acceso y auditoría?
- ¿Cuál es el presupuesto mensual máximo para el piloto?

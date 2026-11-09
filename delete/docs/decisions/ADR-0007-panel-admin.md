# ADR-0007: Interfaz administrativa y gestión mediante el backend

Autores:
- @D1010A1011
- @frtobarn
- @mattsar
- @Riam14
- @sebas2404

Fecha: 2026-09-30
 
## Estado

Aceptado
 
## Contexto

El diseño arquitectónico incluye una interfaz para estudiantes y un panel administrativo, además de capacidades de backend para gestionar usuarios, parqueaderos y nodos. La administración y los mapas se mantienen a nivel arquitectónico: sus requisitos detallados, criterios de aceptación, autenticación/autorización y despliegue aún están pendientes.

El modelo de datos sí establece una asociación 1:1 entre parqueadero y nodo, y almacena una coordenada puntual para el parqueadero. Esto define datos que el backend debe validar, pero no determina cómo se capturan esas coordenadas en la interfaz ni qué proveedor cartográfico se utilizará.
 
## Decisión

BikeGuardian tendrá una interfaz administrativa diferenciada de la interfaz de estudiantes. Ambas solicitarán operaciones al backend por HTTP; el backend será el propietario de los datos y aplicará validación y autorización antes de aceptar cambios. La decisión cubre el límite arquitectónico entre interfaces y backend, no la selección de framework, empaquetado, despliegue, rutas HTTP ni experiencia de selección de coordenadas.
 
## Alternativas consideradas

- **Integrar la experiencia administrativa dentro de la vista de estudiantes:** la arquitectura distingue ambas interfaces por actor y responsabilidad, pero no decide si compartirán repositorio, bundle o despliegue. Ese empaquetado queda abierto.
- **Capturar coordenadas mediante campos numéricos o mediante un mapa interactivo:** el modelo requiere una coordenada puntual, pero los documentos no comparan estas interacciones. La elección necesita requisitos de usabilidad y validación geográfica.
- **Reutilizar MapLibre u otro proveedor/librería cartográfica:** el proveedor y la tecnología de mapas permanecen pendientes; no se registra aquí una selección ni una garantía de precisión por reutilizar una librería.
 
## Consecuencias

### Positivas
- Se identifican responsabilidades y audiencias distintas para las interfaces de estudiantes y administración.
- La validación y autorización de cambios se centralizan en el backend, evitando confiar en controles implementados únicamente en el cliente.
- La propiedad autoritativa del parqueadero y su asociación con el nodo permanece en el backend y MongoDB, de acuerdo con ADR-0004.

### Negativas y costos aceptados
- El panel requiere requisitos verificables de autenticación, autorización, roles y auditoría antes de habilitar operaciones de escritura.
- La gestión debe preservar la asociación 1:1 parqueadero-nodo y definir el ciclo de vida de desactivación sin borrar historial necesario.
- La separación lógica de interfaces no garantiza aislamiento de despliegue; ese costo dependerá de la solución de empaquetado que se elija.
 
## Relación con el RFC

El RFC de administración debe definir los casos de uso y criterios de aceptación del panel, el modelo de identidad y autorización, las operaciones permitidas por rol, la auditoría y las reglas de validación geoespacial. Este ADR no aprueba un proveedor de mapas, una estrategia de despliegue independiente ni un contrato REST específico.

## Preguntas abiertas

- ¿Qué operaciones administrativas están dentro del piloto y qué criterios de aceptación aplican a parqueaderos, nodos y usuarios?
- ¿Qué proveedor de identidad y políticas de autorización se usarán? ¿Qué roles pueden leer, crear, editar, desactivar o eliminar cada recurso?
- ¿Qué auditoría se requiere para cambios de capacidad, coordenadas y asociación parqueadero-nodo?
- ¿La coordenada puntual actual es suficiente? ¿Qué límites geográficos, validaciones y precisión requiere el campus?
- ¿Se necesita un selector cartográfico? Si es así, ¿qué proveedor, librería y estrategia de reutilización cumplen los requisitos y el presupuesto?
- ¿Las interfaces compartirán repositorio, artefacto de compilación o despliegue, o solo el contrato HTTP?
- ¿La baja de un nodo será lógica o física, y cómo se conservarán la ocupación e historial que el sistema decida necesitar?

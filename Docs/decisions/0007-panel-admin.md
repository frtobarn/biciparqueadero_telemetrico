# ADR-0007: Panel de Administración desacoplado y selección geoespacial de nodos

Autores:
- @D1010A1011
- @frtobarn
- @mattsar
- @Riam14
- @sebas2404

Fecha: 2026-09-30
 
## Estado: 

Aceptado
 
## Contexto

El sistema BikeGuardian requiere una interfaz exclusiva para administradores y operadores del campus que permita realizar la gestión del ciclo de vida de los nodos de parqueadero (Crear, Leer, Actualizar y Eliminar — CRUD).

Actualmente, las coordenadas ([longitud, latitud]) de los nodos y su capacidad total son datos críticos. Introducir coordenadas manualmente en formato texto o JSON suele generar errores humanos (ubicación de marcadores en edificios incorrectos o fuera del campus).

Por otro lado, la PWA del usuario final (bike-guardian-front) ya cuenta con la configuración de MapLibre GL / WebGL para renderizar el mapa del campus en 3D. Se hace necesario definir la arquitectura del portal de administración (bike-guardian-admin), garantizar que no interfiera con la PWA de estudiantes y reutilizar la lógica de mapeo para permitir la selección de coordenadas mediante un selector geográfico ("minimapa").
 
## Decisión

Proponemos construir bike-guardian-admin como un portal web independiente desarrollado en React + TypeScript + Tailwind CSS, desplegado en un puerto/subdominio separado (ejemplo: puerto 5174 en desarrollo local).

- Gestión de Nodos y Operaciones CRUD:

El panel administrará la entidad Nodo interactuando exclusivamente con la API REST HTTP expuesta por bike-guardian-back (Fastify) mediante controladores protegidos por autenticación administrativa.

Las operaciones de creación (POST /api/v1/nodos), edición (PUT/PATCH /api/v1/nodos/:id) y eliminación (DELETE /api/v1/nodos/:id) invalidarán automáticamente las cachés de datos en la PWA a través de la sincronización en el backend.

- Integración del Minimapa Selector de Coordenadas:

El panel de administración integrará un componente de minimapa interactivo reutilizando las dependencias base de renderizado (maplibre-gl y react-map-gl) presentes en bike-guardian-front.

Mecanismo de selección: Al crear o editar un nodo, el administrador podrá arrastrar un pin o hacer clic directo sobre el minimapa del campus para capturar y auto-completar los campos de coordenadas geográficas ([longitud, latitud]).

- Aislamiento de Aplicaciones:

bike-guardian-admin no compartirá código en tiempo de ejecución ni estado directo en navegador con bike-guardian-front. La única fuente de verdad y canal de comunicación entre ambos será el Backend central.
 
## Alternativas consideradas

- Incluir el panel administrativo dentro de la PWA del cliente (bike-guardian-front):

**Descartado:** Aumenta innecesariamente el tamaño del bundle que descargan los estudiantes en sus celulares, expone rutas administrativas en el cliente y complica el Service Worker de la PWA.

- Ingreso manual de coordenadas mediante inputs numéricos (Latitud / Longitud):

**Descartado:** Produce alta tasa de errores en la ubicación de los marcadores dentro del mapa del campus.

- Usar una librería de mapas diferente para el Admin (ej. Leaflet 2D) mientras la PWA usa MapLibre 3D:

**Descartado**: Duplica la curva de aprendizaje y el mantenimiento. Reutilizar la misma pila de MapLibre GL en ambas apps garantiza la misma precisión visual en las coordenadas del campus.
 
## Consecuencias

### Positivas
- Experiencia de usuario administrativa fluida: Asignación precisa de la ubicación de los nodos reduciendo a cero los errores tipográficos en coordenadas.

- Seguridad y separación de responsabilidades: La PWA de estudiantes se mantiene liviana y sin lógica sensible de administración.

- Despliegue independiente: El portal administrativo puede actualizarse, reiniciar o estar tras una VPN sin afectar la disponibilidad del mapa público para los estudiantes.

- Reutilización de componentes: El motor de mapa de la PWA se empaqueta como módulo o componente reutilizable entre ambos frontends.

### Negativas y costos aceptados
- Mantenimiento de un segundo proyecto web (bike-guardian-admin) con su propia tubería de compilación, Dockerfile y puerto de servicio.

- Necesidad de implementar control de acceso basado en roles (RBAC) y autenticación segura en el Backend (bike-guardian-back) para proteger las rutas de edición/eliminación de nodos.
 
## Relación con un RFC 
Este ADR concreta la arquitectura de la interfaz gráfica administrativa, la separación de paquetes respecto a la PWA de usuarios finales y el mecanismo visual para garantizar la precisión de la información geoespacial. Las políticas específicas de autenticación de usuarios administradores (ej. integración con SSO institucional) y los niveles de permisos por rol quedan dentro del alcance del RFC de seguridad y el desarrollo de casos de uso del backend.

## Preguntas Abiertas

- ¿Cómo se debe compartir la lógica/componente del mapa entre bike-guardian-front y bike-guardian-admin?

**Opción A:** Copiar y pegar el componente de MapLibre GL en ambos proyectos para mantener total independencia de compilación.

**Opción B:** Crear un paquete interno o carpeta compartida (shared/ui) si el repositorio evoluciona a un Monorepo oficial con pnpm workspaces.

- ¿Se deben poder definir zonas poligonales (geofencing) o solo marcadores puntuales?

Actualmente el modelo soporta un punto [longitud, latitud].

- ¿Cómo debe manejar el Admin la baja o desactivación de un nodo en tiempo real?

Si un nodo pasa a estado INACTIVO o MANTENIMIENTO, ¿debe borrarse de la colección de MongoDB o únicamente ocultarse en la PWA del usuario conservando su historial de telemetría?

- ¿Se requiere autenticación por credenciales propias o integración con el correo institucional (OAuth/OIDC)?

Definir si para el prototipo/piloto se utilizará un JWT con credenciales básicas almacenadas en el backend o si se requiere iniciar sesión con la cuenta de la universidad.

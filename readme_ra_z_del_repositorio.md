# 🚲 BikeGuardian — Sistema de Gestión de Capacidad en Tiempo Real y Monitoreo de Presencia en Biciparqueaderos

**Universidad Nacional de Colombia — Sede Bogotá**  
**Asignatura:** Ingeniería de Software I (2026-II)  
**Equipo:** **G6IS (Team 6)**  
- Fabián Ricardo Tobar Numesqui (`@frtobarn`)
- Johan Mateo Velásquez Sarmiento (`@mattsar`)
- Juan David Míguez Alba (`@D1010A1011`)
- Juan Sebastián Bernal Jiménez (`@sebas2404`)
- Rosario Isabel Agudelo Murrillo (`@Riam14`)

---

## 1. ¿Qué es BikeGuardian?

**BikeGuardian** es un sistema híbrido de borde y nube (*Edge–Cloud*) diseñado para optimizar la movilidad en bicicleta dentro del campus de la Universidad Nacional de Colombia. El sistema resuelve dos problemáticas críticas de la comunidad universitaria:
1. **Sincronización y consulta en tiempo real de cupos disponibles (`REQ-USR-002`):** A través de nodos de borde basados en Raspberry Pi 3B que procesan localmente cuadros de video mediante visión por computador (sin transmitir ni almacenar grabaciones de personas para garantizar el cumplimiento de la Ley 1581 de 2012 de Habeas Data, `ADR-0001`), el sistema actualiza y presenta la disponibilidad exacta de cada biciparqueadero.
2. **Monitoreo de presencia y alerta temprana ante posibles retiros no autorizados (`REQ-USR-003` y `REQ-USR-004`):** Permite a los biciusuarios iniciar una sesión de custodia vinculada a la etiqueta UHF RFID de su bicicleta, realizando verificaciones periódicas que distinguen entre la presencia normal, una falla técnica del lector (`READ_ERROR`) y una secuencia de tres ausencias consecutivas con lector operativo (`POSSIBLE_ABSENCE_DETECTED`), emitiendo una alerta oportuna y permitiendo cerrar voluntariamente el monitoreo al retirar la bicicleta.

---

## 2. Alcance del Incremento Actual (Walking Skeleton)

Para esta iteración se implementa un **Walking Skeleton** funcional de extremo a extremo que atraviesa todas las capas y componentes arquitectónicos del sistema:
- **Adquisición en el Borde (`edge-node` en Raspberry Pi 3B):** Captura o simula eventos de lectura RFID y conteo de ocupación, anonimiza el identificador de etiqueta mediante hash criptográfico (`tagHash`) y publica payloads JSON versionados con `messageId` único.
- **Transporte e Ingesta Idempotente (`mosquitto` + `TELEMETRY`):** Recibe las observaciones desde la Raspberry Pi, reclama atómicamente el `messageId` en base de datos para descartar duplicados (`QoS 1`) y clasifica la observación en `TagScanOutcome`, `OccupancyCountOutcome` o `ReaderFaultOutcome`.
- **Lógica de Negocio en Backend (`MONITOR` + `PARKING` en Node.js / Fastify + TypeScript):** Ejecuta las reglas de negocio `BR-01` a `BR-04`, devuelve el resumen verificable `ObservationProcessingSummary`, utiliza un doble de prueba (*Stub*) para el proveedor externo de notificaciones Push (`StubNotificationDispatchAdapter`) y recalcula los cupos libres.
- **Persistencia (`MongoDB`):** Almacena como única fuente de verdad las sesiones activas, incidentes de ausencia embebidos, estado de biciparqueaderos y mensajes deduplicados.
- **Capa de Presentación (`PWA Estudiante` en React + TypeScript):** Permite al usuario consultar en vivo la disponibilidad de los biciparqueaderos, iniciar y detener el monitoreo de su bicicleta y observar las transiciones de estado en tiempo real.

---

## 3. Estructura de Carpetas del Repositorio

El proyecto sigue la estructura multicapa definida en `ADR-0003` y `ADR-0010`:

```text
bike-guardian/
├── README.md                          # Documentación principal, manifiesto y licencias
├── LICENSE                            # Licencia del software del proyecto (MIT)
├── docker-compose.yml                 # Orquestación de servicios (MongoDB, Mosquitto, Backend, Frontend)
├── .env.example                       # Plantilla de variables de entorno
├── docs/
│   ├── requirements/                  # Especificaciones REQ-USR-002.md, REQ-USR-003.md y Matriz .xlsx
│   ├── design/                        # Entregable 1, Entregable 2, Diagramas y WORK_PLAN.md
│   └── decisions/                     # Registros de Decisión de Arquitectura (ADR 0001 a 0010)
├── infra/
│   ├── mosquitto/mosquitto.conf       # Configuración del broker MQTT Eclipse Mosquitto
│   └── mongo/init-mongo.js            # Script de creación de colecciones, índices únicos/TTL y semillas
├── edge-node/                         # Software ejecutado en el Nodo de Borde (Raspberry Pi 3B)
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── payload-builder.ts         # Construcción de NodeTelemetryPayload y hashing SHA-256
│       ├── rfid-reader-adapter.ts     # Adaptador hacia el lector UHF RFID / modo simulación
│       ├── edge-publisher.ts          # Publicador MQTT (QoS 1) / HTTP hacia el servidor CentOS
│       └── skeleton-demo-runner.ts    # CLI para ejecutar escenarios de prueba en vivo
├── backend/                           # Backend Central en Node.js + Fastify + TypeScript (3 Capas)
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── config/                    # Carga y validación de variables de entorno
│       ├── presentation/              # CAPA 1: Presentación (Controladores HTTP y Handlers MQTT)
│       │   ├── http/routes/           # monitoring-routes.ts, parking-routes.ts
│       │   ├── http/schemas/          # Esquemas JSON de validación Fastify
│       │   └── mqtt/                  # telemetry-mqtt-handler.ts
│       ├── core/                      # CAPA 2: Lógica de Negocio (Dominio, Casos de Uso y Puertos)
│       │   ├── domain/                # MonitoringSession.ts, BicycleParkingLot.ts, ObservationOutcome.ts
│       │   ├── use-cases/             # TelemetryIngestionService.ts, MonitoringUseCaseService.ts, ParkingAvailabilityService.ts
│       │   └── ports/                 # Contratos MonitoringObservationPort, ParkingOccupancyPort, Repositorios
│       ├── infrastructure/            # CAPA 3: Acceso a Datos y Adaptadores Externos
│       │   ├── database/              # Conexión @fastify/mongodb
│       │   ├── repositories/          # Implementaciones MongoDB de los repositorios
│       │   └── stubs/                 # StubNotificationDispatchAdapter.ts (Doble de prueba Push)
│       └── app.ts                     # Punto de entrada e inyección de dependencias
└── frontend/                          # Aplicación Web Cliente (React + TypeScript + Vite)
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── api/bike-guardian-api.ts   # Cliente HTTP hacia el Backend
        ├── components/                # MonitoringSessionPanel.tsx, ParkingAvailabilityView.tsx
        └── App.tsx                    # Vista principal integrada
```

---

## 4. Cómo Levantar y Ejecutar el Proyecto

### Prerrequisitos
- **En el servidor / VM CentOS (o entorno local):** Docker Engine `>= 24.0` y Docker Compose Plugin `>= 2.20`.
- **En el Nodo de Borde (Raspberry Pi 3B):** Node.js `>= 20.x` y `pnpm` (o `npm`).

### Paso 1: Configurar variables de entorno
```bash
cp .env.example .env
```

### Paso 2: Levantar los servicios centrales (Base de Datos, Broker MQTT, Backend y Frontend)
```bash
docker compose up -d --build
```
Esto levantará automáticamente:
- **Frontend (React PWA):** `http://<IP_SERVIDOR>:5173`
- **Backend API (Fastify HTTP):** `http://<IP_SERVIDOR>:3000/api/v1`
- **Broker MQTT (Eclipse Mosquitto):** `mqtt://<IP_SERVIDOR>:1883`
- **Base de Datos (MongoDB):** Puerto interno `27017` (inicializado con las colecciones, índices únicos parciales y biciparqueaderos semilla).

### Paso 3: Ejecutar el Nodo de Borde desde la Raspberry Pi
```bash
cd edge-node
pnpm install
MQTT_BROKER_URL=mqtt://<IP_SERVIDOR>:1883 API_BASE_URL=http://<IP_SERVIDOR>:3000 pnpm run demo
```

---

## 5. Manifiesto de Dependencias del Software

A continuación se declaran todas las dependencias directas de producción, desarrollo e infraestructura utilizadas en el sistema:

### A. Infraestructura y Contenedores (`docker-compose.yml`)
| Componente | Imagen / Paquete Oficial | Versión | Propósito en el Sistema |
|---|---|---|---|
| **MongoDB** | `mongo` | `7.0` | Motor de base de datos documental (fuente de verdad de sesiones, parqueaderos e idempotencia). |
| **Eclipse Mosquitto** | `eclipse-mosquitto` | `2.0` | Broker de mensajería MQTT ligero para recibir telemetría desde los nodos de borde (`QoS 1`). |
| **Node.js Runtime** | `node` (Alpine) | `20-alpine` | Entorno de ejecución para la compilación y despliegue del Backend y herramientas del Frontend. |
| **Nginx** | `nginx` (Alpine) | `1.27-alpine` | Servidor web ligero para servir los artefactos estáticos compilados de la PWA en producción. |

### B. Backend (`backend/package.json`) y Nodo de Borde (`edge-node/package.json`)
| Paquete | Versión | Tipo | Propósito |
|---|---|---|---|
| `fastify` | `^5.0.0` | Producción | Framework HTTP de alto rendimiento y baja sobrecarga con validación JSON Schema integrada (`ADR-0003`). |
| `@fastify/cors` | `^10.0.0` | Producción | Gestión de políticas CORS entre la PWA y el servidor API. |
| `@fastify/mongodb` | `^9.0.0` | Producción | Conector oficial de Fastify para el driver nativo de MongoDB con manejo de pool de conexiones (`ADR-0004`). |
| `mongodb` | `^6.9.0` | Producción | Driver nativo de MongoDB para Node.js. |
| `mqtt` | `^5.10.0` | Producción | Cliente MQTT para publicar desde la Raspberry Pi y suscribirse en la capa de ingesta del Backend. |
| `@nordicid/nurapi` | `^1.x` | Producción (Edge) | SDK de comunicación serial con el lector UHF RFID Nordic ID Stix en la Raspberry Pi (`ADR-0006`). |
| `typescript` | `^5.6.0` | Desarrollo | Compilador y verificador estático de tipos para garantizar el cumplimiento de contratos e interfaces (`ADR-0010`). |
| `tsx` | `^4.19.0` | Desarrollo | Ejecutor directo de archivos TypeScript para desarrollo y scripts CLI en el nodo de borde. |
| `@types/node` | `^20.16.0` | Desarrollo | Definiciones de tipos de Node.js (incluyendo el módulo nativo `crypto` usado para `SHA-256` y `randomUUID`). |

### C. Frontend (`frontend/package.json`)
| Paquete | Versión | Tipo | Propósito |
|---|---|---|---|
| `react` / `react-dom` | `^18.3.1` | Producción | Librería de construcción de interfaces de usuario basada en componentes (`ADR-0002`). |
| `maplibre-gl` | `^4.7.0` | Producción | Motor de renderizado cartográfico open-source basado en WebGL para el mapa del campus (`ADR-0007`). |
| `lucide-react` | `^0.454.0` | Producción | Iconografía visual para los estados de custodia y disponibilidad de biciparqueaderos. |
| `vite` | `^5.4.0` | Desarrollo | Empaquetador y servidor de desarrollo para la aplicación web en TypeScript. |
| `tailwindcss` | `^3.4.0` | Desarrollo | Framework de utilidades CSS para el diseño responsivo móvil y de escritorio. |

---

## 6. Licencias y Cumplimiento Legal de Software de Terceros

### 6.1 Licencia del Proyecto BikeGuardian
El código fuente original desarrollado por el equipo **G6IS (Team 6)** para **BikeGuardian** se distribuye bajo la **Licencia MIT** (ver archivo [`LICENSE`](./LICENSE)). Esto permite su uso académico, modificación y distribución citando la autoría del equipo.

### 6.2 Auditoría de Licencias de Dependencias de Terceros
Se verificaron las licencias de todas las librerías, motores de infraestructura y herramientas incluidas en el manifiesto para garantizar la ausencia de conflictos legales o cláusulas contaminantes (*copyleft* restrictivo en bibliotecas enlazadas):

| Dependencia / Componente | Licencia Oficial | Tipo de Licencia | Compatibilidad e Implicaciones para BikeGuardian |
|---|---|---:|---|
| **Fastify, `@fastify/mongodb`, `@fastify/cors`, `MQTT.js`** | **MIT License** | Permisiva | **100% Compatible.** Permite uso, modificación y redistribución libre manteniendo el aviso de copyright en `node_modules`. |
| **React, React DOM, Vite, Tailwind CSS, TypeScript, `tsx`** | **MIT License** | Permisiva | **100% Compatible.** Sin restricciones de enlace ni obligación de abrir código derivado. |
| **Driver Nativo `mongodb` para Node.js** | **Apache License 2.0** | Permisiva | **100% Compatible.** Permite enlace directo desde nuestro código MIT en la capa de `infrastructure`. |
| **MapLibre GL JS (`maplibre-gl`)** | **BSD-3-Clause License** | Permisiva | **100% Compatible.** Derivado libre y comunitario; requiere conservar atribución de mapas (ej. `© OpenStreetMap contributors`). |
| **Motor de Base de Datos MongoDB Community Server (`mongo:7.0`)** | **SSPL v1 (Server Side Public License)** | Copyleft de Servicio | **Compatible en nuestro uso.** La licencia SSPL v1 solo exige liberar todo el stack de gestión si se ofrece **MongoDB mismo como un servicio gestionado (DBaaS) a terceros**. Consumir MongoDB como base de datos interna de una aplicación propia (BikeGuardian) mediante el driver Apache-2.0 **no activa las restricciones de la SSPL**. |
| **Broker Eclipse Mosquitto (`eclipse-mosquitto:2.0`)** | **EPL-2.0 / EDL-1.0** (Eclipse Public / Distribution License) | Débilmente Copyleft / Permisiva | **Compatible.** Mosquitto se ejecuta como un proceso/contenedor independiente sin modificar su código fuente C, comunicándose únicamente por sockets de red MQTT. |
| **LiteRT (TensorFlow Lite Runtime en el Nodo Edge)** | **Apache License 2.0** | Permisiva | **100% Compatible** para inferencia local de conteo de bicicletas en la Raspberry Pi (`ADR-0001`). |
# ADR-0010: Convenciones de codificación en TypeScript, nomenclatura y organización de carpetas

Autores:
- Equipo G6IS (Team 6): @D1010A1011, @frtobarn, @mattsar, @Riam14, @sebas2404

Fecha: 2026-11-10

## Estado

Aceptado

## Contexto

Para construir el incremento funcional del proyecto **BikeGuardian** bajo la estrategia de **Walking Skeleton** (conectando el nodo de borde en Raspberry Pi, el broker MQTT, el backend en Fastify, la persistencia en MongoDB y la PWA en React dentro del entorno de despliegue), los cinco integrantes del equipo desarrollarán componentes en paralelo que deben integrarse sin fricciones.

Sin acuerdos explícitos sobre el lenguaje de tipado, las convenciones de nombres (variables, clases, constantes, archivos, colecciones y rutas) y la ubicación de los módulos según las capas ya definidas en el diseño arquitectónico (`01_Architectural_and_Detailed_Design.md` y `02_Interaction_and_Data_Design.md`), existe un alto riesgo de errores de integración, inconsistencias en los contratos JSON/MQTT y discrepancias con los nombres de clases y operaciones especificados en los diagramas de diseño.

## Decisión

Adoptamos **TypeScript** como lenguaje unificado para el desarrollo de los paquetes de software (`backend`, `frontend` y módulos de integración en `edge-node`), manteniendo la separación de capas ya establecida en el diseño de componentes y aplicando las siguientes convenciones de nomenclatura y estructura de directorios, siempre respetando las restricciones nativas de cada tecnología o framework:

### 1. Convenciones de Nomenclatura (Naming Conventions)

| Elemento | Convención | Ejemplo en BikeGuardian | Excepción / Restricción Tecnológica |
|---|---|---|---|
| **Clases, Interfaces, Tipos (`type`) y Componentes React** | `PascalCase` | `MonitoringSession`, `TelemetryIngestionService`, `MonitoringObservationPort`, `MonitoringSessionPanel.tsx` | Los componentes funcionales de React exigen `PascalCase` en JSX/TSX. |
| **Variables, Propiedades, Funciones y Métodos** | `camelCase` | `consecutiveMisses`, `tagHash`, `processValidated()`, `findActiveByTagHash()` | En los documentos de MongoDB el identificador primario conserva `_id` por restricción nativa del driver de MongoDB (`@fastify/mongodb`). |
| **Constantes Globales y Valores de `enum`** | `UPPER_SNAKE_CASE` | `DEFAULT_MISS_THRESHOLD`, `IN_MONITORING`, `POSSIBLE_ABSENCE_DETECTED`, `READ_ERROR` | Variables de entorno en `.env` y `docker-compose.yml` también usan `UPPER_SNAKE_CASE` (`MONGO_URI`, `MQTT_BROKER_URL`). |
| **Carpetas, Rutas HTTP y Archivos de Infraestructura / Configuración** | `kebab-case` | `use-cases/`, `monitoring-routes.ts`, `/api/v1/parking-lots`, `edge-publisher.ts` | Los archivos que exportan una única clase de dominio o un único componente React pueden nombrarse en `PascalCase.ts` / `PascalCase.tsx` (`MonitoringSession.ts`) o en `kebab-case.ts` según la capa. |
| **Colecciones de MongoDB** | `snake_case` (plural) | `monitoring_sessions`, `bicycle_parking_lots`, `processed_telemetry_messages` | Alineado con la Sección 2.2 del Entregable 2 (`02_Interaction_and_Data_Design.md`). |
| **Tópicos MQTT** | `kebab-case` jerárquico con `/` | `bikeguardian/v1/nodes/{nodeId}/telemetry` | Estándar de jerarquía de tópicos en brokers MQTT (Eclipse Mosquitto). |

### 2. Estructura de Carpetas Alineada con el Diseño de Componentes

El repositorio se organiza reflejando los límites arquitectónicos (*Boundaries*) definidos en `primerborradordiseño_v1v1.drawio` y en el Entregable 1, manteniendo en el backend las tres capas claramente separadas (`presentation`, `core`, `infrastructure`) establecidas en `ADR-0003`:

```text
bike-guardian/
├── README.md
├── LICENSE
├── docker-compose.yml
├── .env.example
├── docs/
│   ├── requirements/
│   ├── design/
│   └── decisions/
├── infra/
│   ├── mosquitto/
│   └── mongo/
├── edge-node/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── config/
│       ├── presentation/          # Capa de Presentación / Entrada (HTTP Routes & MQTT Handlers)
│       │   ├── http/
│       │   │   ├── routes/
│       │   │   └── schemas/
│       │   └── mqtt/
│       ├── core/                  # Capa de Lógica de Negocio (Independiente de transporte y BD)
│       │   ├── domain/
│       │   ├── use-cases/
│       │   └── ports/
│       └── infrastructure/        # Capa de Acceso a Datos y Adaptadores Externos
│           ├── database/
│           ├── repositories/
│           └── stubs/
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── api/
        ├── components/
        └── App.tsx
```

### 3. Reglas de Coherencia con el Diseño y Modularidad

- **Fidelidad de Contratos:** Los nombres de clases, puertos y firmas de métodos en `backend/src/core/` deben coincidir con los especificados en los Entregables 1 y 2 (`TelemetryIngestionService.accept`, `MonitoringUseCaseService.processValidated`, `MonitoringSession.recordMiss`, `BicycleParkingLot.applyOccupancy`).
- **Independencia de Capas:** Ninguna clase dentro de `core/domain/` o `core/use-cases/` puede importar librerías de transporte (`fastify`, `mqtt`) ni el driver de base de datos (`mongodb`). Toda comunicación con el exterior ocurre a través de las interfaces definidas en `core/ports/`.
- **Legibilidad sobre restricciones numéricas rígidas:** No se impone un límite artificial de líneas por función que obligue a fragmentar innecesariamente métodos cohesivos (como esquemas JSON de Fastify o componentes declarativos de React); en su lugar, se exige que cada método cumpla una única responsabilidad clara conforme a la Sección 3.4 del Entregable 1.

## Alternativas consideradas

- **Usar JavaScript sin tipado en el backend y TypeScript solo en el frontend:** descartada porque perdemos la verificación estática en tiempo de compilación sobre el contrato polimórfico `ObservationOutcome` (`TagScanOutcome`, `OccupancyCountOutcome`, `ReaderFaultOutcome`) y `ObservationProcessingSummary`.
- **Imponer un límite estricto de líneas por función mediante linter bloqueante:** descartada porque en configuraciones de rutas de Fastify, definiciones de esquemas JSON y componentes de interfaz en React genera divisiones artificiales que dificultan la lectura sin aportar cohesión real.
- **Agrupar todo el código del backend en una sola carpeta sin separar `presentation`, `core` e `infrastructure`:** descartada porque contradice `ADR-0003` y acopla la lógica de negocio a Fastify y MongoDB.

## Consecuencias

### Positivas

- El compilador de TypeScript (`tsc`) verifica automáticamente que los llamadores e implementaciones respeten las firmas e interfaces diseñadas en los Entregables 1 y 2.
- Cualquier integrante del equipo (o el docente al auditar el repositorio) puede ubicar de inmediato dónde vive cada componente del diagrama arquitectónico.
- Se respetan las convenciones idiomáticas de React, Fastify, MongoDB y MQTT sin colisiones de sintaxis.

### Negativas y costos aceptados

- Se requiere un paso de compilación (`tsc` / `tsx`) en los `Dockerfile` y scripts de desarrollo de `backend` y `edge-node`.
- Todo cambio en una interfaz de `core/ports/` exige actualizar simultáneamente el caso de uso y el adaptador o *stub* correspondiente para que la compilación sea exitosa.
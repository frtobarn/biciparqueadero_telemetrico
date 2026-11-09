# BikeGuardian — Biciparqueadero Telemétrico

Proyecto de curso de **Ingeniería de Software I (2026-II)** — Universidad Nacional de Colombia, Sede Bogotá.
**Equipo 6 (G6IS).** Docente: Alejandro Pulido.

Este repositorio contiene los **artefactos de ingeniería** (requisitos, diseño y decisiones de arquitectura) de **BikeGuardian**, no código de implementación.

---

## ¿Qué es BikeGuardian?

BikeGuardian permite a la comunidad de biciusuarios y al personal administrativo de la Universidad Nacional consultar en **tiempo real la disponibilidad exacta de cupos** en los biciparqueaderos del campus y **supervisar la permanencia** de las bicicletas estacionadas para alertar tempranamente ante posibles retiros no autorizados.

Los nodos de adquisición procesan localmente, **en el borde**, las imágenes de ocupación y las lecturas de presencia RFID **sin exponer grabaciones ni rastrear personas** (Ley 1581 de 2012), y envían observaciones de telemetría a un núcleo central que administra el aforo, las sesiones de custodia, las alertas y las vistas de usuario.

### Capacidades principales

- **Sincronización de cupos en tiempo real** entre mapa y lista, con estado "Lleno (100 %)" (`REQ-USR-002`).
- **Custodia y alerta temprana**: monitoreo periódico de presencia y alerta ante 3 ausencias consecutivas sin falsas alarmas por fallo de lector (`REQ-USR-003`).
- **Finalización de estadía** con liberación de cupo y silenciamiento de alertas (`REQ-USR-004`).
- **Conciliación de anomalías** de acceso por parte del operador (`REQ-USR-005`).
- **Administración** de biciparqueaderos y capacidades (`REQ-USR-008`).
- **Recomendación y desvío** de parqueo según la próxima clase (`REQ-USR-006`/`007`, planificados).

---

## Equipo 6

| Integrante | GitHub |
|---|---|
| Juan Sebastian Bernal Jimenez | @sebas2404 |
| Rosario Isabel Agudelo Murillo | @Riam14 |
| Fabian Ricardo Tobar Numesqui | @frtobarn |
| Juan David Miguez Alba | @D1010A1011 |
| Johan Mateo Velasquez Sarmiento | @mattsar |

---

## Estructura del repositorio

```text
docs/
├── requirements/     Requisitos (REQ-USR-xxx, RNF-ORG/PRD-xxx), historias de usuario y matriz
├── design/           Entregables de diseño (arquitectura, interacción y datos) + diagramas
├── decisions/        Architecture Decision Records (ADR 0001–0009)
├── templates/        Plantillas de requisito, diseño y ADR, con ejemplos resueltos
├── changelog/        Registro de cambios de la reconciliación documental (CL-01–CL-13)
└── tasks/            Descripciones de las actividades del curso y seguimiento de entregables
```

> La carpeta `delete/docs/` (fuera de este árbol) es un **respaldo histórico** del set de documentos previo, con un esquema de IDs legacy. No forma parte del set vigente.

---

## Fuente de verdad

El artefacto autoritativo del proyecto es la **Matriz de Requerimientos de Usuario**:

- `docs/requirements/Requerimientos_Usuario_Bike_Guardian.xlsx` (y sus exportaciones a CSV).

Define **18 requisitos**: 10 funcionales (`REQ-USR-001` … `REQ-USR-010`) y 8 no funcionales (`RNF-PRD-001` … `005`, `RNF-ORG-001` … `003`), priorizados con **MoSCoW** (9 Must · 7 Should · 2 Could). Cualquier otro artefacto se alinea con esta matriz.

### Esquema de identificadores

| Tipo | Prefijo | Ejemplo |
|---|---|---|
| Requisito funcional | `REQ-USR-NNN` | `REQ-USR-003` |
| Requisito no funcional | `RNF-PRD-NNN` / `RNF-ORG-NNN` | `RNF-PRD-002` |
| Historia de usuario | `HU-NNN` | `HU-002` |
| Decisión de arquitectura | `NNNN-slug.md` | `0008-edge-observations-cloud-monitoring.md` |

---

## Documentos clave

| Documento | Descripción |
|---|---|
| [`docs/requirements/`](docs/requirements/) | Requisitos funcionales y no funcionales, `User_Histories.md` y la matriz |
| [`docs/design/01_Architectural_and_Detailed_Design.md`](docs/design/01_Architectural_and_Detailed_Design.md) | Diseño arquitectónico y detallado (componentes, clases, trazabilidad) |
| [`docs/design/02_Interaction_and_Data_Design.md`](docs/design/02_Interaction_and_Data_Design.md) | Diseño de interacción (secuencias), modelo de datos y contrato de interfaz |
| [`docs/decisions/`](docs/decisions/) | ADR 0001–0009 (nodos edge, frontend, backend, base de datos, infraestructura, RFID, panel admin, observaciones edge/nube, diferimiento de REQ-USR-001) |
| [`docs/changelog/README.md`](docs/changelog/README.md) | Registro de la reconciliación documental |

Los diagramas están escritos en **Mermaid** y se renderizan directamente en GitHub.

---

## Estado del proyecto

Documentación en fase de **diseño** (Entrega 1). Alcance acordado para la Entrega Final:

- **Especificados:** `REQ-USR-002`, `003`, `004`, `005`, `008` y los 8 RNF.
- **Diferido:** `REQ-USR-001` (validación de acceso en portería) — fuera de alcance de esta entrega por restricción de tiempo y ausencia de hardware; el inicio/cierre de custodia se cubre vía `REQ-USR-003`/`004`. Ver [`docs/decisions/0009-req-usr-001-fuera-de-alcance.md`](docs/decisions/0009-req-usr-001-fuera-de-alcance.md).
- **Planificados (stubs):** `REQ-USR-006`, `007` (Should) y `REQ-USR-009`, `010` (Could).

Decisiones tecnológicas registradas en los ADR: nodos **Raspberry Pi** con visión local, **React PWA**, backend **Node.js/Fastify + MQTT**, **MongoDB**, infraestructura cloud y lectura **RFID** en el borde.

---

## Convenciones

- Los requisitos siguen `docs/templates/Requirement_Template.md`; los diseños, las plantillas de entregable; los ADR, `docs/templates/adr_template.md`.
- Los ADR son **inmutables** una vez aceptados: si una decisión cambia, se escribe un ADR nuevo que reemplaza al anterior.
- Todo cambio estructural sobre la documentación se registra en `docs/changelog/`.

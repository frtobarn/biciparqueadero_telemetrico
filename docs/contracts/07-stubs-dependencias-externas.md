# Contrato 7 — Stubs de dependencias externas

| | |
|---|---|
| **Propósito** | Permitir avanzar el incremento sin las dependencias externas que aún no existen (notificaciones push, mapa MapLibre). Son **dobles de prueba** según el contrato; se reemplazan por la implementación real en Fase 2 (commit `stub → real` registrado en Git). |
| **Owner** | David `@D1010A1011` (stubs backend) / Sebastián `@sebas2404` (stub mapa frontend) |
| **Revisores** | Fabián (backend) / Rosario (frontend) |

> **No modificable unilateralmente.** Aunque son temporales, su firma debe coincidir con el puerto
> real para que el reemplazo en Fase 2 no obligue a tocar a los llamadores.

---

## 7.1 Stub `NotificationDispatchPort`

Pertenece al dominio de monitoreo (`REQ-USR-003`), **diferido**. Se incluye el puerto para que el
caso de uso compile y para validar el Escenario 7 de `REQ-USR-003` cuando llegue la Fase 2.

### Puerto (TypeScript)

```ts
// core/ports/notification-dispatch-port.ts
export type DeliveryResult = 'SAVED_AND_SENT' | 'DELIVERY_FAILED' | 'NOT_APPLICABLE';

export interface NotificationDispatchPort {
  sendAbsenceAlert(sessionId: string, studentId: string): Promise<DeliveryResult>;
  sendSessionConfirmation(
    sessionId: string,
    studentId: string,
    state: string
  ): Promise<DeliveryResult>;
}
```

### Stub (`infrastructure/stubs/StubNotificationDispatchAdapter.ts`)

| Método | Entrada | Salida simulada |
|---|---|---|
| `sendAbsenceAlert` | `sessionId`, `studentId` | `SAVED_AND_SENT` por defecto; `DELIVERY_FAILED` si `studentId` termina en `_fail` (para probar E2). |
| `sendSessionConfirmation` | `sessionId`, `studentId`, `state` | `SAVED_AND_SENT`. |

El stub **no** llama a ningún proveedor externo: registra en log y devuelve el valor acordado.

---

## 7.2 Stub de proveedor de mapa (frontend)

El mapa real (MapLibre + proveedor de teselas) está **diferido**. La PWA renderiza la disponibilidad
con las coordenadas que entrega el Contrato 5, usando un stub que simula el proveedor de teselas.

### Contrato del stub (TypeScript, frontend)

```ts
// frontend/src/api/map-provider-stub.ts
export interface MapMarker {
  lotId: string;
  name: string;
  latitude: number;
  longitude: number;
  label: string; // "Disponibles: N" | "Lleno (100%)" | "Sin sincronizar"
}

export interface MapProvider {
  renderMarkers(markers: MapMarker[]): void;
}
```

### Stub (`MapProviderStub`)

| Método | Entrada | Comportamiento simulado |
|---|---|---|
| `renderMarkers` | `MapMarker[]` | Renderiza una **lista** (no un mapa real) con el `label` por lote. Es suficiente para demostrar la consistencia mapa↔lista (`BR-03`) sin cargar teselas. |

El `label` se deriva de `availabilityStatus` del Contrato 5:
`AVAILABLE → "Disponibles: N"`, `FULL → "Lleno (100%)"`, `READ_ERROR → "Sin sincronizar"`.

---

## Regla de stubs (clase)

1. El stub se crea **según el contrato**, devolviendo exactamente los datos acordados.
2. Se commitea el stub (commit etiquetado, p. ej. `stub: NotificationDispatchPort`).
3. Al integrar la implementación real, se elimina el stub y se commitea el reemplazo
   (commit `stub→real: NotificationDispatchPort`), dejando ambos pasos en el historial de Git.

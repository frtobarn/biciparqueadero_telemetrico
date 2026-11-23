# Verificación de contenedores — BikeGuardian (Walking Skeleton)

Documentación por ingeniería inversa del flujo end-to-end del esqueleto. Para cada
contenedor se indica su rol, el dato que maneja y el comando que lo evidencia.

> **Dónde ejecutar:** en el servidor, desde la carpeta del proyecto
> (`cd /opt/projects/g2/team-6`). Como la máquina es compartida y el proyecto Compose
> se llama `team-6`, los comandos usan el **nombre de contenedor directo**
> (`bike_guardian_*`) para evitar ambigüedad con otros grupos.
>
> **Puertos:** solo `frontend` (host `6173`) y `backend` (host `6000`) publican puerto
> al host. `mongodb` y `mosquitto` **no se exponen**: se accede a ellos vía `docker exec`.

## Arquitectura del flujo

```
edge_sim --publish MQTT (QoS 1)--> mosquitto --> backend (suscriptor)
    --write--> mongodb (fuente de verdad) --> backend (GET /api) --> frontend (PWA)
```

Contrato del payload que viaja por MQTT (ADR-0003), publicado en el tópico
`bikeguardian/v1/nodes/{nodeId}/telemetry`:

```json
{
  "schemaVersion": 1,
  "nodeId": "node_ing_401",
  "timestamp": "2026-11-23T00:00:00.000Z",
  "messageId": "<uuid>",
  "health": { "status": "HEALTHY", "uptimeSeconds": 123 }
}
```

---

## 0. Visión general (todos los contenedores)

```bash
docker ps --filter "name=bike_guardian" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

Demuestra: los 5 servicios del stack arriba, `mongo`/`mqtt` en estado `healthy`, y que
solo `frontend` y `backend` exponen puerto al host.

---

## 1. `bike_guardian_edge_sim` — Nodo de borde (productor MQTT)

**Rol:** simula la Raspberry Pi. **Dato:** genera una señal de salud cada 5 s con un
`messageId` (UUID) único y la publica por MQTT.

```bash
docker logs --tail 10 bike_guardian_edge_sim
```

Salida esperada: líneas `[edge-sim] Publicada señal <uuid>`, un `messageId` nuevo cada 5 s.

---

## 2. `bike_guardian_mqtt` — Broker (transporte)

**Rol:** transporta los mensajes (QoS 1). **Dato:** no almacena datos de negocio; solo
estado de sesión/persistencia MQTT.

Suscripción en vivo para demostrar que los mensajes pasan por el broker (captura 2 y sale):

```bash
docker exec bike_guardian_mqtt mosquitto_sub -h localhost -t 'bikeguardian/v1/nodes/+/telemetry' -C 2 -v
```

Verás el tópico y el JSON del payload (el contrato de arriba). Tráfico interno del broker:

```bash
docker exec bike_guardian_mqtt mosquitto_sub -h localhost -t '$SYS/broker/messages/received' -C 1 -v
```

---

## 3. `bike_guardian_backend` — API + suscriptor (ingesta)

**Rol:** consume MQTT, deduplica por `messageId` y persiste; expone la API HTTP.
**Dato:** traduce el payload a una observación y la guarda vía el repositorio.

Logs de ingesta (muestra `ACCEPTED` frente a `DUPLICATE`):

```bash
docker logs --tail 15 bike_guardian_backend
```

Salida esperada: `[MQTT] Suscrito a bikeguardian/v1/nodes/+/telemetry (QoS 1)` y
`[MQTT] node_ing_401 ACCEPTED (<uuid>)`.

Estado de API + conexión a Mongo (sí sale al host por el `6000`):

```bash
curl -s http://localhost:6000/api/v1/health
# -> {"status":"ok","database":"up","time":"..."}
```

Últimas señales persistidas (lo que ve la PWA):

```bash
curl -s "http://localhost:6000/api/v1/signals?limit=5"
```

Demostrar escritura (POST, crea señal con `nodeId:"manual"`) y borrado (DELETE):

```bash
curl -s -X POST http://localhost:6000/api/v1/signals -H "Content-Type: application/json" -d '{"note":"prueba demo"}'
curl -s -X DELETE http://localhost:6000/api/v1/signals
# -> {"result":"CLEARED","deleted":N}
```

---

## 4. `bike_guardian_mongo` — Base de datos (fuente de verdad)

**Rol:** fuente de verdad del esqueleto. **Dato:** dos colecciones en la base
`bike_guardian`:

- `telemetry_signals` — señales persistidas (lo que consulta la UI).
- `processed_telemetry_messages` — control de idempotencia por `messageId` (índice TTL 24 h).

Colecciones existentes:

```bash
docker exec bike_guardian_mongo mongosh bike_guardian --quiet --eval "db.getCollectionNames()"
```

Conteo de documentos por colección:

```bash
docker exec bike_guardian_mongo mongosh bike_guardian --quiet --eval "({signals: db.telemetry_signals.countDocuments(), processed: db.processed_telemetry_messages.countDocuments()})"
```

Las 3 señales más recientes (el dato real):

```bash
docker exec bike_guardian_mongo mongosh bike_guardian --quiet --eval "db.telemetry_signals.find({}, {_id:0}).sort({observedAt:-1}).limit(3).toArray()"
```

Índices (incluye `uniq_messageId`, que garantiza la deduplicación):

```bash
docker exec bike_guardian_mongo mongosh bike_guardian --quiet --eval "db.telemetry_signals.getIndexes()"
docker exec bike_guardian_mongo mongosh bike_guardian --quiet --eval "db.processed_telemetry_messages.getIndexes()"
```

---

## 5. `bike_guardian_frontend` — PWA (consumidor)

**Rol:** interfaz. **Dato:** no almacena nada propio; consume la API por el proxy de Vite
(`/api` -> backend).

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:6173
curl -s http://localhost:6173/api/v1/health
```

El segundo comando pasa por el proxy de Vite y devuelve el mismo health del backend,
demostrando el enlace frontend -> API.

---

## Prueba end-to-end en una sola corrida

```bash
# 1. Vaciar la base
curl -s -X DELETE http://localhost:6000/api/v1/signals
# 2. Esperar ~6 s a que el edge publique al menos una señal
sleep 6
# 3. Confirmar que la señal recorrió edge -> MQTT -> backend -> Mongo -> API
curl -s "http://localhost:6000/api/v1/signals?limit=5"
```

Si tras vaciar aparecen señales nuevas de `node_ing_401`, queda demostrado que las
5 piezas están conectadas.

---

## Tabla resumen

| Contenedor | Rol | Dato que maneja | Comando que lo evidencia |
|---|---|---|---|
| `bike_guardian_edge_sim` | Productor | Genera payload de salud (UUID `messageId`) | `docker logs bike_guardian_edge_sim` |
| `bike_guardian_mqtt` | Transporte | Mensajes en `bikeguardian/v1/nodes/+/telemetry` | `mosquitto_sub ... -C 2 -v` |
| `bike_guardian_backend` | Ingesta + API | Deduplica y expone HTTP | `curl .../health`, `.../signals` |
| `bike_guardian_mongo` | Fuente de verdad | `telemetry_signals`, `processed_telemetry_messages` | `mongosh ... countDocuments()` |
| `bike_guardian_frontend` | Consumidor | Nada propio; renderiza la API | `curl .../6173/api/v1/health` |

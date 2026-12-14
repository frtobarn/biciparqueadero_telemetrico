# Arranque de BikeGuardian después de hacer pull

Ejecuta estos comandos desde la raíz del repositorio:

```bash
cd ~/projects/biciparqueadero_telemetrico
```

## 1. Crear o actualizar las variables locales

El archivo `.env` no se versiona. Si todavía no existe, créalo a partir de la plantilla:

```bash
cp .env.example .env
```

Los puertos locales por defecto son:

- Frontend: `6173`
- Backend: `6000`
- MQTT: `1883`

## 2. Levantar los contenedores

```bash
docker compose up -d --build
docker compose ps
```

Si el frontend fue instalado antes del pull y conserva un volumen incompleto,
sincroniza las dependencias dentro del contenedor:

```bash
docker compose exec -T frontend npm ci
docker compose restart frontend
```

Este paso instala las dependencias bloqueadas en `frontend/package-lock.json`,
incluyendo `react-map-gl` y `maplibre-gl`.

## 3. Inicializar MongoDB

El script `infra/mongo/init-mongo.js` crea las colecciones, los índices y los
parkings iniciales. Se ejecuta automáticamente solo cuando MongoDB crea el
volumen por primera vez.

Si el volumen ya existía antes de incorporar los cambios de parking, aplica el
script manualmente:

```bash
docker compose exec -T mongodb mongosh --quiet bike_guardian \
  < infra/mongo/init-mongo.js
```

Para confirmar que quedaron cargados los datos:

```bash
docker compose exec -T mongodb mongosh --quiet bike_guardian \
  --eval 'db.bicycle_parking_lots.countDocuments()'
```

El resultado esperado es `2`.

## 4. Comprobar los servicios

```bash
curl http://127.0.0.1:6000/api/v1/health
curl http://127.0.0.1:6173/api/v1/health
curl http://127.0.0.1:6173/api/v1/parking-lots
```

La respuesta de salud debe indicar:

```json
{"status":"ok","database":"up"}
```

La respuesta de parkings debe contener 2 elementos.

Abre el frontend en:

```text
http://localhost:6173
```

## 5. Consultar problemas

```bash
docker compose logs --tail=50 backend
docker compose logs --tail=50 frontend
docker compose logs --tail=50 mongodb
docker compose ps
```

## Inicio limpio

Usa este procedimiento solamente si puedes borrar los datos locales de MongoDB,
Mosquitto y el volumen de dependencias del frontend:

```bash
docker compose down -v
docker compose up -d --build
docker compose exec -T frontend npm ci
docker compose restart frontend
docker compose exec -T mongodb mongosh --quiet bike_guardian \
  < infra/mongo/init-mongo.js
```

`down -v` elimina los datos persistidos de MongoDB y requiere recrearlos.

## Producción en GCP

En el servidor ejecuta el compose con el override de producción:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
```

El backend debe quedar en estado `Up`, no `Restarting`. Comprueba el error exacto
con:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs --tail=100 backend
docker logs --tail=100 bike_guardian_backend
```

Si el backend se reinicia con `127`, verifica primero que existe `tsx` dentro
de la imagen y que no se está montando el volumen antiguo de desarrollo:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml run --rm \
  --no-deps --entrypoint sh backend -c 'test -x node_modules/.bin/tsx && echo tsx-ok'
```

La configuración de producción usa `volumes: !reset []` para quitar los montajes
de código y `node_modules` del modo desarrollo. Después de actualizar el repositorio,
recrea los contenedores:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --force-recreate --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs --tail=50 backend
curl -s http://127.0.0.1:6000/api/v1/health
```

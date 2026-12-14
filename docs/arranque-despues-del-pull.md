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

## Diagnóstico del mapa vacío en GCP

El frontend y la API pueden funcionar aunque el basemap no se muestre. En ese
caso el navegador no puede cargar el estilo o los tiles externos de MapLibre.

Desde el servidor prueba la salida HTTPS de los proveedores:

```bash
curl -I https://basemaps.cartocdn.com/gl/positron-gl-style/style.json
curl -I https://tile.openstreetmap.org/16/31216/23815.png
```

Ambos proveedores deben devolver una respuesta HTTP exitosa.

Desde el navegador abre las herramientas de desarrollador con `F12` y revisa:

1. La pestaña **Network** para errores `401`, `403`, `429`, `ERR_CERT_AUTHORITY_INVALID`
   o errores de DNS/TLS.
2. La pestaña **Console** para errores de carga del estilo, los tiles o WebGL.
3. Selecciona `Mapa` y confirma que se reciben las respuestas de
   `/api/v1/parking-lots`.

El mapa conserva un respaldo con los tiles raster de OpenStreetMap. Si CARTO
continúa fallando, actualiza la imagen del frontend y recrea el contenedor:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build --force-recreate frontend
```bash

## Crear y enviar una rama de corrección

Cuando el arreglo todavía no existe en GitHub, crea una rama local y realiza
el commit:

```bash
git checkout -b fix/docker-compose-prod
git add docker-compose.prod.yml
git commit -m "added production configs"
```

La primera publicación debe incluir el nombre completo de la rama:

```bash
git push -u origin fix/docker-compose-prod
```

No es necesario ejecutar `git pull origin fix/docker-compose-prod` antes del
primer push: la rama remota todavía no existe.

No omitas el sufijo `-prod` al escribir el nombre de la rama. Estas formas son
diferentes:

```text
Correcto: fix/docker-compose-prod
Incorrecto: fix/docker-compose-pro
```

Después del primer push, Git ya conoce la relación entre las ramas local y
remota, así que los siguientes comandos pueden ser:

```bash
git pull
git push
```

Para enviar además los cambios de esta guía:

```bash
git add docs/arranque-despues-del-pull.md
git commit -m "document production startup and branch workflow"
git push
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

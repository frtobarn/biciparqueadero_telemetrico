FROM node:20-alpine

WORKDIR /app

# Copiar manifiestos de dependencias
COPY package.json ./

# Instalar dependencias
RUN npm install --include=dev --no-package-lock
RUN test -x node_modules/.bin/tsx
#Si ls: /app/node_modules/.bin/tsx: No such file or directory, ejecutar
# docker compose run --rm --no-deps --entrypoint npm backend install --include=dev --no-package-lock

# Copiar el código fuente completo
COPY . .

# Exponer el puerto de Fastify
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["npm", "start"]

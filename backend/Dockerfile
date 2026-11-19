FROM node:20-alpine

# Instalamos pnpm de forma verdaderamente global en /usr/local/bin
# Esto evita que corepack intente buscar en el caché de usuarios específicos
RUN npm install -g pnpm@latest

WORKDIR /app

# Copiar manifiestos de dependencias
COPY package.json ./
# Copiamos el pnpm-lock.yaml en caso de que ya lo hayas generado localmente
COPY pnpm-lock.yaml* ./

# Instalar dependencias usando pnpm
RUN pnpm install

# Copiar el código fuente completo
COPY . .

# Exponer el puerto de Fastify
EXPOSE 3000

# Comando para iniciar la aplicación usando pnpm
CMD ["pnpm", "start"]
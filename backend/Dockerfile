FROM node:20-alpine

WORKDIR /app

# Copiar manifiestos de dependencias
COPY package.json ./
# Copiamos el package-lock.json en caso de que ya lo hayas generado localmente
COPY package-lock.json* ./

# Instalar dependencias
RUN npm install

# Copiar el código fuente completo
COPY . .

# Exponer el puerto de Fastify
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["npm", "start"]

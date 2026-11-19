FROM node:20-alpine

WORKDIR /app

# Copiar manifiestos e instalar dependencias (node_modules vive en la imagen/volumen)
COPY package.json ./
COPY package-lock.json* ./
RUN npm install

# Copiar el código fuente
COPY . .

# Puerto del servidor de desarrollo de Vite
EXPOSE 5173

# El comando real lo define docker-compose (npm run dev -- --host 0.0.0.0)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

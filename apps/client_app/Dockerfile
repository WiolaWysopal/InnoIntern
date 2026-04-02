FROM node:20-alpine AS builder
WORKDIR /app

# Kopiujemy wszystkie pliki potrzebne do builda
COPY package*.json ./

RUN npm install

COPY nx.json tsconfig.base.json ./ 
COPY apps/client_app ./apps/client_app

# Eksponujemy port
EXPOSE 3000

# Uruchamiamy SSR
CMD ["npx", "nx", "start", "client_app"]
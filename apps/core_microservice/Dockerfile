FROM node:20-alpine
WORKDIR /app

# Kopiujemy niezbędne pliki z root repo
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY apps/core_microservice ./apps/core_microservice

# Instalujemy zależności
RUN npm install

# Uruchamiamy mikroserwis bezpośrednio przez nx serve
CMD ["npx", "nx", "serve", "core_microservice", "--host", "0.0.0.0"]
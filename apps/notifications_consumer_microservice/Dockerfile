FROM node:20-alpine
WORKDIR /app

# Kopiujemy niezbędne pliki z root repo
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY apps/notifications_consumer_microservice ./apps/notifications_consumer_microservice

# Instalujemy zależności
RUN npm install

# Uruchamiamy mikroserwis bezpośrednio przez nx serve
CMD ["npx", "nx", "serve", "notifications_consumer_microservice", "--host", "0.0.0.0"]
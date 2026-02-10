FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm install

COPY apps/auth_microservice ./apps/auth_microservice

RUN npx nx build auth_microservice

CMD ["npx", "nx", "serve", "auth_microservice", "--host", "0.0.0.0"]
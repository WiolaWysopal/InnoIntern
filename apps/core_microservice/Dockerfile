FROM node:20-bullseye

WORKDIR /app

COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm install

COPY apps/core_microservice ./apps/core_microservice

RUN npx prisma generate --schema=./apps/core_microservice/prisma/schema.prisma

RUN npx nx build core_microservice

CMD ["npx", "nx", "serve", "core_microservice", "--host", "0.0.0.0"]
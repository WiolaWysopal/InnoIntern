FROM node:20-bullseye

WORKDIR /app

COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm install

COPY apps/core_microservice ./apps/core_microservice
COPY packages/db ./packages/db

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma

RUN npx tsc -p packages/db/tsconfig.lib.json
RUN npx nx build core_microservice --verbose

CMD ["npx", "nx", "serve", "core_microservice", "--host", "0.0.0.0"]
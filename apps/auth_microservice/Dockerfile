FROM node:20-bullseye

WORKDIR /app

COPY package.json package-lock.json ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY tsconfig.json ./

RUN npm ci

COPY apps ./apps
COPY packages ./packages

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma

RUN npx nx build @org/db --verbose

RUN npx nx build auth_microservice --verbose

CMD ["npx", "nx", "serve", "auth_microservice", "--host", "0.0.0.0"]

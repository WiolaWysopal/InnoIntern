FROM node:20-bullseye

WORKDIR /app

ENV CI=true
ENV NX_DAEMON=false

COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./
COPY apps/core_microservice ./apps/core_microservice
COPY packages ./packages
COPY libs ./libs

RUN npm ci

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma
RUN npx tsc -p packages/db/tsconfig.lib.json
# RUN npx nx reset
RUN npx nx build @org/shared-dto --skip-nx-cache --verbose
RUN npx nx build core_microservice --skip-nx-cache --verbose

CMD ["npx", "nx", "serve", "core_microservice", "--host", "0.0.0.0"]
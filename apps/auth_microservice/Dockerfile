FROM node:20-bullseye

WORKDIR /app

ENV CI=true
ENV NX_DAEMON=false

COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./
COPY apps/auth_microservice ./apps/auth_microservice
COPY packages ./packages
COPY libs ./libs

RUN npm ci

RUN npm ls bcryptjs >/dev/null 2>&1 || npm i bcryptjs
RUN npm ls @types/bcryptjs >/dev/null 2>&1 || npm i -D @types/bcryptjs

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma
RUN npx nx build @org/shared-dto --skip-nx-cache
RUN npx nx build auth_microservice --skip-nx-cache --verbose
RUN npx nx run auth_microservice:prune-lockfile --skip-nx-cache
RUN npx nx run auth_microservice:copy-workspace-modules --skip-nx-cache

CMD ["sh", "-c", "npx prisma migrate deploy --schema=./packages/db/prisma/schema.prisma && node apps/auth_microservice/dist/main.js"]
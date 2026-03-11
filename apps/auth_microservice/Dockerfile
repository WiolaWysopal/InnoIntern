FROM node:20-bullseye

WORKDIR /app

COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./

COPY apps/auth_microservice/package.json ./apps/auth_microservice/
COPY packages/db/package.json ./packages/db/
COPY libs/shared/dto/package.json ./libs/shared/dto/

RUN npm ci

RUN npm ls bcryptjs >/dev/null 2>&1 || npm i bcryptjs
RUN npm ls @types/bcryptjs >/dev/null 2>&1 || npm i -D @types/bcryptjs

COPY apps/auth_microservice ./apps/auth_microservice
COPY packages/db ./packages/db
COPY libs ./libs

ENV NX_DAEMON=false
ENV CI=true

RUN node -e "console.log('resolve @org/db ->', require.resolve('@org/db'))"

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma
RUN npx nx build @org/shared-dto --skip-nx-cache
RUN npx nx build auth_microservice --verbose --skip-nx-cache
RUN npx nx run auth_microservice:prune-lockfile --skip-nx-cache
RUN npx nx run auth_microservice:copy-workspace-modules --skip-nx-cache

WORKDIR /app

CMD ["sh", "-c", "npx prisma migrate deploy --schema=./packages/db/prisma/schema.prisma && node apps/auth_microservice/dist/main.js"]
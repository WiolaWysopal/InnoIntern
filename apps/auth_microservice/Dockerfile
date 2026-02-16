FROM node:20-bullseye

WORKDIR /app

COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./

COPY apps/auth_microservice/package.json ./apps/auth_microservice/
COPY packages/db/package.json ./packages/db/

RUN npm ci

RUN npm ls bcryptjs >/dev/null 2>&1 || npm i bcryptjs
RUN npm ls @types/bcryptjs >/dev/null 2>&1 || npm i -D @types/bcryptjs

COPY apps/auth_microservice ./apps/auth_microservice
COPY packages/db ./packages/db

ENV NX_DAEMON=false
ENV CI=true

RUN node -e "console.log('resolve @org/db ->', require.resolve('@org/db'))"

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma
RUN npx nx build auth_microservice --verbose --skip-nx-cache

CMD ["npx", "nx", "serve", "auth_microservice", "--host", "0.0.0.0"]

FROM node:20-bullseye

WORKDIR /app

# Root manifesty
COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./

# WAŻNE: kopiuj package.json DO KONKRETNYCH FOLDERÓW projektów
# (a nie apps/*/package.json -> ./apps/)
COPY apps/auth_microservice/package.json ./apps/auth_microservice/
COPY packages/db/package.json ./packages/db/

# Jeśli auth korzysta z innych paczek z packages/* (np. @org/shared), dodaj analogicznie:
# COPY packages/shared/package.json ./packages/shared/
# COPY packages/config/package.json ./packages/config/

RUN npm ci

# "Wszystko w Dockerfile": dociągnij brakujące paczki, jeśli ich nie ma
RUN npm ls bcryptjs >/dev/null 2>&1 || npm i bcryptjs
RUN npm ls @types/bcryptjs >/dev/null 2>&1 || npm i -D @types/bcryptjs

# Teraz dopiero kod
COPY apps/auth_microservice ./apps/auth_microservice
COPY packages/db ./packages/db
# + ewentualne inne paczki:
# COPY packages/shared ./packages/shared

ENV NX_DAEMON=false
ENV CI=true

# Szybka diagnostyka — jeśli to poleci, to znaczy że @org/db nadal nie jest zlinkowane
RUN node -e "console.log('resolve @org/db ->', require.resolve('@org/db'))"

RUN npx prisma generate --schema=./packages/db/prisma/schema.prisma
RUN npx nx build auth_microservice --verbose --skip-nx-cache

CMD ["npx", "nx", "serve", "auth_microservice", "--host", "0.0.0.0"]

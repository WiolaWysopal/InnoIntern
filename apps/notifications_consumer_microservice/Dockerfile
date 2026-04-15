FROM node:20-alpine

WORKDIR /app

ENV CI=true
ENV NX_DAEMON=false

COPY package.json package-lock.json nx.json tsconfig.base.json tsconfig.json ./
COPY apps/notifications_consumer_microservice ./apps/notifications_consumer_microservice
COPY packages ./packages
COPY libs ./libs

RUN npm ci

RUN npx nx build notifications_consumer_microservice --skip-nx-cache --verbose

CMD ["npx", "nx", "serve", "notifications_consumer_microservice", "--host", "0.0.0.0"]
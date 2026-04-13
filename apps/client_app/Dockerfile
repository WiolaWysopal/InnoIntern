FROM node:20-alpine

WORKDIR /app

ENV CI=true
ENV NX_DAEMON=false

COPY . .

RUN npm install

RUN npx nx reset
RUN npx nx sync
RUN npx nx build @org/shared-dto --skip-nx-cache --verbose

ENV NODE_ENV=production

EXPOSE 3000

CMD ["sh", "-c", "npx nx start client_app"]
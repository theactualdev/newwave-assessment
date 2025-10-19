FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./

RUN npm ci

COPY src/ ./src/

RUN npm run build

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/lib ./lib

ENV NODE_ENV=production
ENV METRICS_PORT=9090

EXPOSE 9090

CMD ["node", "lib/worker.js"]


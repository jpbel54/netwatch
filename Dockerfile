# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
COPY packages/server/package.json ./packages/server/
COPY packages/client/package.json ./packages/client/
RUN npm install

# Copy source
COPY tsconfig.base.json ./
COPY packages/server/ ./packages/server/
COPY packages/client/ ./packages/client/

# Build client
RUN npm -w packages/client run build

# Build server
RUN npm -w packages/server run build

# Production stage
FROM node:20-alpine

RUN apk add --no-cache nmap iputils speedtest-cli

WORKDIR /app

# Copy built artifacts
COPY --from=builder /app/package.json ./
COPY --from=builder /app/packages/server/package.json ./packages/server/
COPY --from=builder /app/packages/server/dist/ ./packages/server/dist/
COPY --from=builder /app/packages/client/dist/ ./packages/client/dist/
COPY --from=builder /app/node_modules/ ./node_modules/
COPY --from=builder /app/packages/server/node_modules/ ./packages/server/node_modules/

# Config volume
VOLUME /etc/netwatch
VOLUME /app/data

ENV NETWATCH_DB_PATH=/app/data/netwatch.db

EXPOSE 3000

CMD ["node", "packages/server/dist/index.js"]

# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Also available as a standalone image target for database operations.
FROM dependencies AS tooling
COPY prisma ./prisma
COPY prisma7.config.ts ./
RUN npm run db:generate
USER node
CMD ["npm", "run", "db:migrate"]

FROM dependencies AS builder
COPY . .
# This URL is public configuration, not a storage credential.
ARG R2_IMAGE_UPLOADS_URL=""
ARG STORAGE_PUBLIC_URL=""
# A placeholder URL satisfies module initialization; no live database is needed to build.
RUN DOCKER_BUILD=1 \
    DATABASE_URL="postgresql://build:build@127.0.0.1:5432/nikos_photography" \
    npm run build

FROM base AS runner
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
# Direct Docker deployments need migration and seed tooling at runtime too.
COPY --from=tooling --chown=node:node /app/node_modules ./node_modules
COPY --from=tooling --chown=node:node /app/prisma ./prisma
COPY --from=tooling --chown=node:node /app/src/generated/prisma ./src/generated/prisma
COPY --from=tooling --chown=node:node /app/package.json /app/prisma7.config.ts ./
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --chown=node:node scripts/bootstrap-database.ts ./scripts/bootstrap-database.ts
COPY --chmod=755 docker-entrypoint.sh ./docker-entrypoint.sh
RUN mkdir -p .next/cache public/uploads \
    && sed -i 's/\r$//' docker-entrypoint.sh \
    && chown -R node:node .next public/uploads
USER node
EXPOSE 3000
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "server.js"]

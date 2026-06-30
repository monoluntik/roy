FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/bot/package.json apps/bot/package.json
COPY packages/db/package.json packages/db/package.json
RUN npm ci
COPY packages/db packages/db
COPY apps/bot apps/bot
COPY drizzle drizzle
RUN npm run build --workspace packages/db
RUN npm run build --workspace apps/bot

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/bot/package.json apps/bot/package.json
COPY packages/db/package.json packages/db/package.json
RUN npm ci --omit=dev
COPY --from=build /app/packages/db/dist packages/db/dist
COPY --from=build /app/apps/bot/dist apps/bot/dist
COPY --from=build /app/drizzle drizzle
WORKDIR /app/apps/bot
CMD ["sh", "-c", "node dist/db/migrate.js && node dist/index.js"]

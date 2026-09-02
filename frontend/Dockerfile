# ---- deps stage ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- build stage ----
FROM node:20-alpine AS build
WORKDIR /app
ARG NEXT_PUBLIC_API_URL=""
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- runner stage ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# standalone-style trim: keep only what `next start` actually requires
ENV NEXT_TELEMETRY_DISABLED=1

# Run as non-root
RUN addgroup -S nodejs \
    && adduser -S nextjs -G nodejs
USER nextjs

COPY --from=build --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=build --chown=nextjs:nodejs /app/next.config.js ./next.config.js
# next needs the runtime slice of node_modules (not devDeps), plus the build
COPY --from=build --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=build --chown=nextjs:nodejs /app/.next ./.next

EXPOSE 3000
CMD ["npx", "next", "start", "-p", "3000"]

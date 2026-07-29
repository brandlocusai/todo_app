# ---------------------------------------------------
# Base image
# ---------------------------------------------------
FROM node:20-alpine AS base

# ---------------------------------------------------
# Stage 1: Install dependencies
# ---------------------------------------------------
FROM base AS deps
# Install libc6-compat for compatibility with Alpine Linux
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package manifests and Prisma schema
COPY package.json package-lock.json* ./
COPY prisma ./prisma/

# Install all dependencies
RUN npm ci

# ---------------------------------------------------
# Stage 2: Build Next.js application
# ---------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Disable telemetry during build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Generate Prisma Client and build Next.js output
RUN npx prisma generate
RUN npm run build

# ---------------------------------------------------
# Stage 3: Production runner image
# ---------------------------------------------------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create a non-root user for running the application safely
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone build assets
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]

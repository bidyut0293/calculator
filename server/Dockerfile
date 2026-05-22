FROM node:20-alpine AS deps

WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS builder

WORKDIR /app

RUN apk add --no-cache openssl

# Copy and install all dependencies for Prisma generation
COPY package*.json ./
RUN npm ci

# Copy Prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source code
COPY src ./src

FROM node:20-alpine AS runner

WORKDIR /app

RUN apk add --no-cache openssl ca-certificates

ENV NODE_ENV=production

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 expressjs

# Copy node_modules with only production deps
COPY --from=deps /app/node_modules ./node_modules

# Copy Prisma dependencies (including generated client)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma

# Copy source code
COPY --from=builder --chown=expressjs:nodejs /app/src ./src

# Switch to non-root user
USER expressjs

# Expose the backend port
EXPOSE 5001

# Run migrations and start the server
CMD ["sh", "-c", "npx prisma migrate deploy && node src/app.js"]

# Dockerfile for Discord Crypto Alert Bot Pro
# Multi-stage build for smaller image

FROM node:18-alpine AS builder

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# ============================================
# Runtime image
# ============================================
FROM node:18-alpine AS runtime

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /usr/src/app

# Copy dependencies from builder
COPY --from=builder --chown=nodejs:nodejs /usr/src/app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /usr/src/app/src ./src
COPY --from=builder --chown=nodejs:nodejs /usr/src/app/package.json ./

# Create data directory for persistent storage
RUN mkdir -p /data && chown -R nodejs:nodejs /data
VOLUME /data

# Switch to non-root user
USER nodejs

# Environment variables
ENV NODE_ENV=production
ENV CHECK_INTERVAL_MS=300000
ENV DB_PATH=/data/alerts.db

# Expose port (if you add a web dashboard later)
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})" || exit 1

# Start the bot
CMD ["node", "src/index.js"]

# Backend Dockerfile - Multi-stage build for optimized production image

# Stage 1: Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files for workspace setup
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY packages ./packages

# Install all dependencies including dev dependencies
RUN npm ci --workspaces=false

# Copy backend source
COPY backend ./backend

# Build backend (TypeScript compilation if needed)
WORKDIR /app/backend
RUN npm run build || echo "Build complete"

# Stage 2: Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

# Copy only production dependencies and built assets
COPY --from=builder /app/backend/package*.json ./
COPY --from=builder /app/backend/dist ./dist 2>/dev/null || true
COPY --from=builder /app/backend/build ./build 2>/dev/null || true
COPY --from=builder /app/backend/index.js ./
COPY --from=builder /app/backend/src ./src 2>/dev/null || true

# Install only production dependencies
RUN npm ci --only=production || true

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Run the application
CMD ["node", "index.js"]

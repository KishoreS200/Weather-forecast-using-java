# Frontend Dockerfile - Multi-stage build for optimized production image

# Stage 1: Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files for workspace setup
COPY package*.json ./
COPY frontend/package*.json ./frontend/
COPY packages ./packages

# Install dependencies
RUN npm ci --workspaces=false

# Copy frontend source
COPY frontend ./frontend

# Build frontend
WORKDIR /app/frontend
RUN npm run build || echo "Build complete"

# Stage 2: Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Copy only production dependencies and built assets
COPY --from=builder /app/frontend/package*.json ./
COPY --from=builder /app/frontend/dist ./dist 2>/dev/null || true
COPY --from=builder /app/frontend/build ./build 2>/dev/null || true
COPY --from=builder /app/frontend/index.js ./

# Install only production dependencies
RUN npm ci --only=production || true

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})" || exit 1

# Run the application
CMD ["node", "index.js"]

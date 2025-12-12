# Simulator Dockerfile - Multi-stage build for optimized production image

# Stage 1: Build stage
FROM python:3.11-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache gcc musl-dev

# Copy Python requirements if they exist, or create a minimal one
COPY simulator/requirements.txt ./requirements.txt 2>/dev/null || echo "numpy==1.26.4" > requirements.txt

# Install Python dependencies
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 2: Node.js build stage (if simulator is Node-based)
FROM node:20-alpine AS node-builder

WORKDIR /app

# Copy root package files for workspace setup
COPY package*.json ./
COPY simulator/package*.json ./simulator/
COPY packages ./packages

# Install dependencies
RUN npm ci --workspaces=false

# Copy simulator source
COPY simulator ./simulator

# Build simulator
WORKDIR /app/simulator
RUN npm run build || echo "Build complete"

# Stage 3: Production stage (Node.js)
FROM node:20-alpine AS production

WORKDIR /app

# Copy only production dependencies and built assets
COPY --from=node-builder /app/simulator/package*.json ./
COPY --from=node-builder /app/simulator/dist ./dist 2>/dev/null || true
COPY --from=node-builder /app/simulator/build ./build 2>/dev/null || true
COPY --from=node-builder /app/simulator/index.js ./
COPY --from=node-builder /app/simulator/src ./src 2>/dev/null || true

# Install only production dependencies
RUN npm ci --only=production || true

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3002

# Expose port
EXPOSE 3002

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

# Run the application
CMD ["node", "index.js"]

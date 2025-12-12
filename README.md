# Weather Monorepo

A production-ready monorepo for weather data services featuring real-time updates, 3D visualization, time-series analytics, and comprehensive infrastructure automation.

## 🌟 Features

- **Real-time Weather Data**: WebSocket-based live updates with sub-second latency
- **3D Visualization**: Interactive weather models with WebGL/Three.js
- **Time-Series Analytics**: TimescaleDB-powered historical data analysis
- **Weather Simulation**: Configurable synthetic data generation for testing
- **Horizontal Scaling**: Auto-scaling deployments with Kubernetes HPA
- **Production-Ready**: Complete Docker, Kubernetes, and CI/CD setup
- **Comprehensive Monitoring**: Prometheus metrics, structured logging, and alerting

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Development](#development)
- [Deployment](#deployment)
- [API Reference](#api-reference)
- [Configuration](#configuration)
- [Monitoring & Operations](#monitoring--operations)
- [Performance & Scaling](#performance--scaling)
- [Contributing](#contributing)

## 🚀 Quick Start

### Local Development with Docker Compose

The fastest way to get started:

```bash
# Clone repository
git clone https://github.com/your-org/weather-monorepo.git
cd weather-monorepo

# Copy environment configuration
cp .env.example .env

# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Access services
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# Health Check: http://localhost:3001/health
```

That's it! The stack will automatically:
- Initialize PostgreSQL with TimescaleDB extensions
- Create database schema and indexes
- Seed sample weather data
- Start all services with hot-reload

### Prerequisites

**For Docker Compose (Development):**
- Docker 20.10+ with Docker Compose 2.0+
- 4GB+ RAM available for containers

**For Local Development:**
- Node.js v18+ or v20+
- npm v9+ (or pnpm/yarn if preferred)
- PostgreSQL 14+ with TimescaleDB extension
- Redis 7+

**For Kubernetes Deployment:**
- kubectl 1.24+
- Kubernetes cluster (1.24+)
- Helm 3+ (optional)

### Installation

```bash
# Install all dependencies and set up workspaces
npm install

# This will:
# 1. Install root dependencies
# 2. Install workspace-specific dependencies
# 3. Set up Husky hooks
```

## Development Workflow

### Available Scripts

**Root level scripts:**

```bash
# Install dependencies (bootstrap the monorepo)
npm run bootstrap

# Run linting across all workspaces
npm run lint

# Format all code
npm run format

# Check formatting without making changes
npm run format:check

# Run tests (placeholder - add your test commands)
npm test

# Build all workspaces
npm run build
```

**Workspace-specific scripts:**

Each workspace has its own scripts. Navigate to a workspace and run:

```bash
cd frontend
npm start  # Start frontend dev server
npm build  # Build frontend
npm test   # Run frontend tests
```

### Adding a New Package

1. Create a new directory under `packages/`
2. Add a `package.json` file
3. Add the package to the root `workspaces` array in `package.json`
4. Run `npm install` to update workspace links

### Code Quality

This repository uses:

- **ESLint** for JavaScript/TypeScript linting
- **Prettier** for code formatting
- **Husky** for Git hooks (pre-commit formatting and linting)

Pre-commit hooks will automatically:

- Check code formatting
- Run linting

## Folder Structure

### `frontend/`

The frontend application workspace. This is where your web application code lives (React, Vue, Svelte, etc.).

**Key files:**

- `package.json` - Frontend dependencies and scripts
- `src/` - Source code
- `public/` - Static assets

### `backend/`

The backend services workspace. This contains your API servers, business logic, and data processing.

**Key files:**

- `package.json` - Backend dependencies and scripts
- `src/` - Source code
- `routes/` - API routes
- `controllers/` - Business logic

### `simulator/`

The weather data simulator workspace. This contains code for generating synthetic weather data for testing and development.

**Key files:**

- `package.json` - Simulator dependencies and scripts
- `src/` - Simulation algorithms
- `data/` - Sample and generated data

### `infrastructure/`

The infrastructure as code workspace. This contains deployment configurations, cloud resources, and CI/CD pipelines.

**Key files:**

- `package.json` - Infrastructure tooling
- `terraform/` - Terraform configurations
- `kubernetes/` - Kubernetes manifests
- `scripts/` - Deployment scripts

### `packages/common/`

Shared TypeScript utilities and types that can be used across all workspaces.

**Current utilities:**

- `types/telemetry.ts` - Telemetry event interfaces
- `utils/env.ts` - Environment variable loading helpers

### `data/`

Sample data files for development and testing:

- `sample-geojson.json` - Sample GeoJSON data with weather station locations
- `sample-telemetry.json` - Sample telemetry events

## Shared Types and Utilities

### Telemetry Types

The `@weather/common` package provides TypeScript interfaces for telemetry events:

```typescript
import { WeatherTelemetryEvent, SystemTelemetryEvent } from '@weather/common';

const weatherEvent: WeatherTelemetryEvent = {
  timestamp: '2024-01-15T10:30:00Z',
  eventType: 'weather',
  source: 'weather-station-1',
  data: {
    temperature: 22.5,
    humidity: 65,
    // ... other weather data
  },
};
```

### Environment Utilities

```typescript
import { loadEnv, getEnv, getEnvNumber, getEnvBoolean } from '@weather/common';

// Load environment variables
loadEnv();

// Get environment variables with type safety
const apiKey = getEnv('API_KEY');
const port = getEnvNumber('PORT', 3000);
const debugMode = getEnvBoolean('DEBUG', false);
```

## Contribution Guidelines

### Branching Strategy

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - Feature branches
- `bugfix/*` - Bug fix branches
- `chore/*` - Maintenance and tooling updates

### Commit Messages

Follow conventional commits:

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, missing semicolons)
- `refactor:` - Code refactoring
- `test:` - Adding or modifying tests
- `chore:` - Build process or auxiliary tool changes

### Pull Request Process

1. Create a feature branch from `develop`
2. Make your changes and commit with descriptive messages
3. Run `npm run format` and `npm run lint` to ensure code quality
4. Push your branch and create a pull request to `develop`
5. Get code review approval
6. Merge to `develop`

### Code Review Checklist

- [ ] Code follows the existing style and patterns
- [ ] All tests pass
- [ ] New code has appropriate test coverage
- [ ] Documentation is updated
- [ ] No console.log statements in production code
- [ ] Error handling is appropriate
- [ ] Code is properly formatted and linted

## Build and Deployment

### Local Development

```bash
# Start all services (example - customize as needed)
cd backend && npm start &  # Start backend in background
cd frontend && npm start   # Start frontend
```

### Production Build

```bash
# Build all workspaces
npm run build

# Build specific workspace
cd frontend && npm run build
```

### Deployment

Deployment configurations are in the `infrastructure/` workspace. Common deployment targets:

- **Development**: Automatically deployed from `develop` branch
- **Staging**: Manually triggered from release candidates
- **Production**: Manually triggered from `main` branch

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────┐
│                 Client Layer                         │
│  Web Browser / Mobile App / External APIs           │
└─────────────┬───────────────────────────────────────┘
              │ HTTPS / WSS
┌─────────────▼───────────────────────────────────────┐
│          Load Balancer / Ingress (NGINX)            │
└───┬─────────────────────────────────────────────┬───┘
    │                                             │
┌───▼────────────────┐              ┌────────────▼────┐
│  Frontend Service  │              │  Backend Service │
│  React/Vue + 3D    │◄─────────────┤  Node.js + WS   │
│  (2-6 replicas)    │  REST/WS     │  (3-10 replicas)│
└────────────────────┘              └────────┬─────────┘
                                             │
                                    ┌────────▼─────────┐
                                    │ Simulator Service│
                                    │  Data Generator  │
                                    │   (1 replica)    │
                                    └────────┬─────────┘
                                             │
         ┌───────────────────────────────────┴──────────┐
         │                                              │
    ┌────▼─────┐                              ┌────────▼──────┐
    │  Redis   │                              │  PostgreSQL   │
    │  Cache   │                              │ + TimescaleDB │
    │  Pub/Sub │                              │  Time-Series  │
    └──────────┘                              └───────────────┘
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture documentation including:
- Component diagrams (Mermaid)
- Data flow diagrams
- Database schema
- Scaling strategies
- Performance optimization

### Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React/Vue.js, Three.js (3D), WebGL, Leaflet/Mapbox |
| **Backend** | Node.js, Express, WebSocket (ws/Socket.io) |
| **Simulator** | Node.js/Python, NumPy (data generation) |
| **Database** | PostgreSQL 16, TimescaleDB (time-series) |
| **Cache** | Redis 7 (cache, pub/sub, rate limiting) |
| **Container** | Docker, Docker Compose |
| **Orchestration** | Kubernetes 1.24+, Helm |
| **CI/CD** | GitHub Actions |
| **Monitoring** | Prometheus, Grafana, OpenTelemetry |

## 💻 Development

### Project Structure

```
weather-monorepo/
├── frontend/              # Frontend application
│   ├── Dockerfile         # Multi-stage production build
│   ├── index.js          # Entry point
│   └── package.json
├── backend/               # Backend API server
│   ├── Dockerfile         # Multi-stage production build
│   ├── index.js          # Entry point
│   └── package.json
├── simulator/             # Weather data simulator
│   ├── Dockerfile         # Multi-stage production build
│   ├── index.js          # Entry point
│   └── package.json
├── packages/              # Shared packages
│   └── common/           # Shared types and utilities
│       └── src/
│           ├── types/    # TypeScript interfaces
│           └── utils/    # Utility functions
├── infrastructure/        # Infrastructure as code
│   └── k8s/              # Kubernetes manifests
│       ├── namespace.yaml
│       ├── configmap.yaml
│       ├── secret.yaml
│       ├── *-deployment.yaml
│       └── README.md
├── scripts/               # Operational scripts
│   ├── init-db.sh        # Database initialization
│   ├── seed-data.sh      # Data seeding
│   └── wait-for-it.sh    # Service readiness
├── data/                  # Sample datasets
│   ├── sample-geojson.json
│   └── sample-telemetry.json
├── .github/workflows/     # CI/CD pipelines
│   ├── ci.yml            # Lint, test, security scan
│   ├── docker-build.yml  # Build & push Docker images
│   └── deploy.yml        # Deploy to Kubernetes
├── docker-compose.yml     # Local development stack
├── .env.example          # Environment configuration template
├── ARCHITECTURE.md       # Architecture documentation
├── DEPLOYMENT.md         # Deployment guide
└── RUNBOOKS.md           # Operational runbooks
```

### Workspace Scripts

**Root level commands:**

```bash
# Install all dependencies
npm install

# Run linting across all workspaces
npm run lint

# Format all code
npm run format

# Check formatting without changes
npm run format:check

# Run tests across all workspaces
npm test

# Build all workspaces
npm run build
```

**Workspace-specific commands:**

```bash
# Backend
cd backend
npm start       # Start development server
npm test        # Run tests
npm run build   # Build for production

# Frontend
cd frontend
npm start       # Start dev server
npm run build   # Build for production

# Simulator
cd simulator
npm start       # Start simulator
```

### Adding Dependencies

```bash
# Add to specific workspace
npm install --workspace=backend express pg ioredis

# Add to root (dev dependencies)
npm install -D prettier eslint

# Add to shared package
npm install --workspace=@weather/common zod
```

### Code Quality

This repository uses:
- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting
- **Husky**: Git hooks for pre-commit checks
- **TypeScript**: Type safety across shared packages

Pre-commit hooks automatically:
- Format code with Prettier
- Run ESLint checks
- Run TypeScript compilation

## 🚢 Deployment

### Docker Compose (Development/Staging)

Complete local stack with all services:

```bash
# Start all services
docker compose up -d

# View logs for all services
docker compose logs -f

# View logs for specific service
docker compose logs -f backend

# Restart specific service
docker compose restart backend

# Stop all services
docker compose down

# Stop and remove volumes (clean slate)
docker compose down -v

# Rebuild after code changes
docker compose build
docker compose up -d
```

**Accessing Services:**
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Backend Health: http://localhost:3001/health
- PostgreSQL: localhost:5432 (user: weather_user, db: weather_db)
- Redis: localhost:6379

### Kubernetes (Production)

Complete production deployment with auto-scaling:

```bash
# Deploy all infrastructure
kubectl apply -f infrastructure/k8s/namespace.yaml
kubectl apply -f infrastructure/k8s/configmap.yaml
kubectl apply -f infrastructure/k8s/secret.yaml
kubectl apply -f infrastructure/k8s/postgres-statefulset.yaml
kubectl apply -f infrastructure/k8s/redis-deployment.yaml
kubectl apply -f infrastructure/k8s/backend-deployment.yaml
kubectl apply -f infrastructure/k8s/frontend-deployment.yaml
kubectl apply -f infrastructure/k8s/simulator-deployment.yaml
kubectl apply -f infrastructure/k8s/ingress.yaml

# Verify deployment
kubectl get all -n weather

# Check logs
kubectl logs -f deployment/backend -n weather

# Port forward for testing
kubectl port-forward svc/backend-service 3001:3001 -n weather
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide including:
- Step-by-step instructions
- Environment configuration
- Database migrations and seeding
- Backup and restore procedures
- Troubleshooting common issues

See [infrastructure/k8s/README.md](./infrastructure/k8s/README.md) for Kubernetes-specific documentation.

### CI/CD Pipelines

GitHub Actions workflows are configured for:

1. **Continuous Integration** (`.github/workflows/ci.yml`)
   - Lint and format checks
   - Unit and integration tests
   - TypeScript type checking
   - Security vulnerability scanning
   - Kubernetes manifest validation
   - Runs on every push and PR

2. **Docker Build** (`.github/workflows/docker-build.yml`)
   - Multi-platform image builds (amd64, arm64)
   - Docker layer caching for faster builds
   - Push to GitHub Container Registry
   - Container vulnerability scanning
   - Runs on push to main/develop

3. **Deployment** (`.github/workflows/deploy.yml`)
   - Automated deployments to staging/production
   - Helm chart packaging
   - Rollout verification
   - Smoke tests
   - Automatic rollback on failure
   - Runs on version tags (v*)

## 📚 API Reference

### Backend API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/health` | Health check endpoint | No |
| `GET` | `/api/weather` | Get current weather data | Optional |
| `GET` | `/api/weather/station/:id` | Get station-specific data | Optional |
| `GET` | `/api/weather/history` | Get historical data with time range | Optional |
| `POST` | `/api/weather` | Submit new weather data | Yes |
| `GET` | `/api/stations` | List all weather stations | No |
| `GET` | `/api/stations/:id` | Get station details | No |
| `POST` | `/api/stations` | Create new station | Yes |
| `GET` | `/api/telemetry` | Get telemetry events | Optional |
| `WS` | `/ws` | WebSocket real-time updates | Optional |

### Example API Requests

**Get Current Weather:**
```bash
curl http://localhost:3001/api/weather

# Response
{
  "data": [
    {
      "stationId": 1,
      "temperature": 22.5,
      "humidity": 65,
      "pressure": 1013.2,
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**Get Historical Data:**
```bash
curl "http://localhost:3001/api/weather/history?start=2024-01-01&end=2024-01-02&stationId=1"

# Response
{
  "data": [...],
  "pagination": {
    "total": 1000,
    "page": 1,
    "pageSize": 100
  }
}
```

**WebSocket Connection:**
```javascript
const ws = new WebSocket('ws://localhost:3001/ws');

ws.on('open', () => {
  console.log('Connected to weather updates');
});

ws.on('message', (data) => {
  const update = JSON.parse(data);
  console.log('Weather update:', update);
});
```

## ⚙️ Configuration

### Environment Variables

All configuration is done via environment variables. Copy `.env.example` to `.env` and customize:

```bash
cp .env.example .env
```

**Key Configuration Sections:**

| Category | Variables | Description |
|----------|-----------|-------------|
| **Application** | `NODE_ENV`, `*_PORT` | Environment and service ports |
| **Database** | `POSTGRES_*`, `DATABASE_URL` | PostgreSQL connection settings |
| **Cache** | `REDIS_*`, `REDIS_URL` | Redis connection and settings |
| **API** | `API_BASE_URL`, `CORS_ORIGIN` | API configuration |
| **WebSocket** | `WS_ENABLED`, `WS_PORT` | WebSocket settings |
| **Simulator** | `SIMULATOR_INTERVAL`, `SIMULATOR_STATIONS` | Simulator configuration |
| **Security** | `JWT_SECRET`, `*_PASSWORD` | Authentication and secrets |
| **Features** | `FEATURE_*` | Feature flags |
| **Performance** | `CACHE_*`, `TIMESERIES_*` | Performance tuning |

See `.env.example` for complete list with descriptions.

### Database Seeding

Sample data is automatically loaded on first startup. The seed includes:

- **Weather Stations**: 2 stations (New York, London) with GeoJSON coordinates
- **Weather Data**: 1000 random data points over last 7 days
- **Telemetry Events**: Sample system and weather events

To manually re-seed:

```bash
# Docker Compose
docker compose exec postgres /scripts/seed-data.sh

# Kubernetes
kubectl exec -it statefulset/postgres -n weather -- /scripts/seed-data.sh
```

**Custom Seed Data:**

1. Add GeoJSON files to `data/` directory
2. Modify `scripts/seed-data.sh` to load your data
3. Restart database initialization

## 📊 Monitoring & Operations

### Health Checks

```bash
# Backend health
curl http://localhost:3001/health

# PostgreSQL health
docker compose exec postgres pg_isready -U weather_user

# Redis health
docker compose exec redis redis-cli ping
```

### Viewing Logs

```bash
# Docker Compose
docker compose logs -f                    # All services
docker compose logs -f backend            # Specific service
docker compose logs --tail=100 backend    # Last 100 lines

# Kubernetes
kubectl logs -f deployment/backend -n weather
kubectl logs -f -l app=backend -n weather --all-containers=true
```

### Accessing Databases

```bash
# PostgreSQL (Docker Compose)
docker compose exec postgres psql -U weather_user -d weather_db

# PostgreSQL (Kubernetes)
kubectl exec -it statefulset/postgres -n weather -- psql -U weather_user -d weather_db

# Redis (Docker Compose)
docker compose exec redis redis-cli

# Redis (Kubernetes)
kubectl exec -it deployment/redis -n weather -- redis-cli
```

### Common Operational Tasks

See [RUNBOOKS.md](./RUNBOOKS.md) for detailed operational runbooks including:
- Monitoring and alerting setup
- Incident response procedures
- Common issues and resolutions
- Maintenance tasks
- Performance tuning guides
- Disaster recovery procedures

## 🚀 Performance & Scaling

### Horizontal Scaling

**Docker Compose:**
```bash
docker compose up -d --scale backend=3 --scale frontend=2
```

**Kubernetes:**
```bash
# Manual scaling
kubectl scale deployment backend --replicas=5 -n weather

# Auto-scaling (HPA already configured)
kubectl get hpa -n weather
```

### Performance Optimization Tips

1. **TimescaleDB Optimization**
   - Use continuous aggregates for common queries
   - Enable compression on old data (30+ days)
   - Set appropriate chunk intervals (7 days default)
   - Add retention policies to auto-delete old data

2. **Redis Caching**
   - Cache frequently accessed data (latest weather, station metadata)
   - Use appropriate TTLs (5 min for real-time, 1 hour for historical)
   - Implement cache warming for critical data

3. **3D Visualization**
   - Implement Level of Detail (LOD) for distant objects
   - Use data decimation for overview mode
   - Batch rendering and frustum culling
   - Progressive data loading

4. **WebSocket Scaling**
   - Use sticky sessions (configured in Kubernetes)
   - Consider Redis pub/sub for multi-instance communication
   - Implement reconnection logic with exponential backoff

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed performance optimization strategies.

## 🤝 Contributing

### Development Workflow

1. Create a feature branch from `develop`
2. Make changes following code style guidelines
3. Run tests and linting: `npm run lint && npm test`
4. Format code: `npm run format`
5. Commit with conventional commit messages
6. Push and create a pull request to `develop`

### Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes

**Examples:**
```
feat(backend): add WebSocket support for real-time updates
fix(frontend): resolve 3D rendering memory leak
docs: update deployment guide with Kubernetes steps
```

## 📄 License

[Add your license information here]

## 📞 Contact & Support

- **Documentation**: See docs/ directory
- **Issues**: [GitHub Issues](https://github.com/your-org/weather-monorepo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/weather-monorepo/discussions)
- **Security**: security@example.com

## 🙏 Acknowledgments

- TimescaleDB for time-series database capabilities
- NOAA for weather data APIs
- Kubernetes and Docker communities

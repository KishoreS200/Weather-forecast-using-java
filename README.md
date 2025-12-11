# Weather Monorepo

A modern monorepo structure for weather services with frontend, backend, simulator, and infrastructure components.

## Architecture Overview

This monorepo uses npm workspaces to manage multiple packages in a single repository:

```
weather-monorepo/
├── frontend/          # Frontend application (React, Vue, etc.)
├── backend/           # Backend services (Node.js, Express, etc.)
├── simulator/         # Weather data simulator
├── infrastructure/    # Infrastructure as code (Terraform, Kubernetes, etc.)
├── packages/          # Shared TypeScript packages
│   └── common/        # Shared types and utilities
├── data/              # Sample data files
└── root configs/      # Repository-wide configuration
```

## Getting Started

### Prerequisites

- Node.js v18+ or v20+
- npm v9+ (or pnpm/yarn if preferred)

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

## Troubleshooting

### Common Issues

**npm install fails:**

- Ensure you have Node.js v18+ installed
- Delete `node_modules` and `package-lock.json` and try again
- Check for network connectivity issues

**Husky hooks not working:**

- Run `npm run prepare` to install Husky
- Ensure `.husky/` directory has execute permissions

**TypeScript errors:**

- Run `npm run build` in the specific workspace
- Check `tsconfig.json` settings

## Future Enhancements

- Add end-to-end testing framework
- Implement CI/CD pipelines
- Add Docker configurations
- Implement logging and monitoring
- Add database migrations
- Implement API documentation (Swagger/OpenAPI)

## License

[Add your license information here]

## Contact

[Add contact information for maintainers]

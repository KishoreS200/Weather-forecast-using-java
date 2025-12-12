# Deployment Guide

Complete guide for deploying the Weather Service platform in different environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Local Development with Docker Compose](#local-development-with-docker-compose)
- [Production Deployment on Kubernetes](#production-deployment-on-kubernetes)
- [Environment Configuration](#environment-configuration)
- [Database Seeding](#database-seeding)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Tools

- **Docker**: 20.10+ and Docker Compose 2.0+
- **Node.js**: 18+ or 20+ (for local development)
- **kubectl**: 1.24+ (for Kubernetes deployment)
- **Git**: For version control

### Optional Tools

- **Helm**: 3.0+ (for Kubernetes package management)
- **k9s**: Terminal UI for Kubernetes
- **kubectx/kubens**: Context and namespace switching

## Local Development with Docker Compose

### Step 1: Clone Repository

```bash
git clone https://github.com/your-org/weather-monorepo.git
cd weather-monorepo
```

### Step 2: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your preferred values
# For local development, defaults are usually sufficient
nano .env
```

### Step 3: Start Services

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Check service health
docker compose ps
```

### Step 4: Access Services

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Backend Health**: http://localhost:3001/health
- **Simulator**: http://localhost:3002
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

### Step 5: Initialize Database

The database is automatically initialized and seeded on first startup. To manually re-seed:

```bash
# Run seed script
docker compose exec postgres /scripts/seed-data.sh

# Or connect to PostgreSQL directly
docker compose exec postgres psql -U weather_user -d weather_db
```

### Common Docker Compose Commands

```bash
# Stop all services
docker compose down

# Stop and remove volumes (clean slate)
docker compose down -v

# Rebuild images
docker compose build

# Restart specific service
docker compose restart backend

# View logs for specific service
docker compose logs -f backend

# Execute command in container
docker compose exec backend sh
```

## Production Deployment on Kubernetes

### Step 1: Prepare Docker Images

```bash
# Build images
docker build -t your-registry/weather-frontend:v1.0.0 -f frontend/Dockerfile .
docker build -t your-registry/weather-backend:v1.0.0 -f backend/Dockerfile .
docker build -t your-registry/weather-simulator:v1.0.0 -f simulator/Dockerfile .

# Push to registry
docker push your-registry/weather-frontend:v1.0.0
docker push your-registry/weather-backend:v1.0.0
docker push your-registry/weather-simulator:v1.0.0
```

### Step 2: Configure Kubernetes Cluster

```bash
# Ensure kubectl is configured
kubectl cluster-info

# Create namespace
kubectl create namespace weather

# Switch to namespace
kubectl config set-context --current --namespace=weather
```

### Step 3: Configure Secrets

```bash
# Generate secure passwords
export POSTGRES_PASSWORD=$(openssl rand -base64 32)
export REDIS_PASSWORD=$(openssl rand -base64 32)
export JWT_SECRET=$(openssl rand -base64 64)

# Create secret
kubectl create secret generic weather-secrets \
  --from-literal=POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
  --from-literal=REDIS_PASSWORD="$REDIS_PASSWORD" \
  --from-literal=JWT_SECRET="$JWT_SECRET" \
  --from-literal=DATABASE_URL="postgresql://weather_user:$POSTGRES_PASSWORD@postgres-service:5432/weather_db" \
  --from-literal=REDIS_URL="redis://:$REDIS_PASSWORD@redis-service:6379/0" \
  -n weather
```

### Step 4: Deploy Infrastructure

```bash
cd infrastructure/k8s

# Deploy in order
kubectl apply -f namespace.yaml
kubectl apply -f configmap.yaml
kubectl apply -f secret.yaml  # Or create manually as above

# Deploy databases
kubectl apply -f postgres-statefulset.yaml
kubectl apply -f redis-deployment.yaml

# Wait for databases to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n weather --timeout=300s
kubectl wait --for=condition=ready pod -l app=redis -n weather --timeout=300s
```

### Step 5: Deploy Applications

```bash
# Update image tags in deployment files
# Edit: backend-deployment.yaml, frontend-deployment.yaml, simulator-deployment.yaml
# Replace: your-registry/weather-{service}:latest
# With: your-registry/weather-{service}:v1.0.0

# Deploy applications
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f simulator-deployment.yaml

# Wait for deployments
kubectl wait --for=condition=available deployment/backend -n weather --timeout=300s
kubectl wait --for=condition=available deployment/frontend -n weather --timeout=300s
```

### Step 6: Deploy Ingress

```bash
# Install NGINX Ingress Controller (if not already installed)
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.9.0/deploy/static/provider/cloud/deploy.yaml

# Update domain names in ingress.yaml
# Edit: weather.example.com -> your-domain.com

# Deploy ingress
kubectl apply -f ingress.yaml

# Get ingress IP
kubectl get ingress -n weather
```

### Step 7: Configure DNS

Point your domain to the ingress IP:

```
A     weather.example.com     -> <INGRESS-IP>
A     api.weather.example.com -> <INGRESS-IP>
```

### Step 8: Verify Deployment

```bash
# Check all resources
kubectl get all -n weather

# Check pod logs
kubectl logs -f deployment/backend -n weather
kubectl logs -f deployment/frontend -n weather

# Test health endpoints
kubectl port-forward svc/backend-service 3001:3001 -n weather
curl http://localhost:3001/health
```

## Environment Configuration

### Environment Variables

All environment variables are documented in `.env.example`. Key configurations:

#### Database Configuration

```bash
POSTGRES_HOST=postgres          # Docker Compose
POSTGRES_HOST=postgres-service  # Kubernetes

POSTGRES_USER=weather_user
POSTGRES_PASSWORD=secure_password_here
POSTGRES_DB=weather_db
```

#### Redis Configuration

```bash
REDIS_HOST=redis          # Docker Compose
REDIS_HOST=redis-service  # Kubernetes

REDIS_PASSWORD=secure_password_here
```

#### Application Configuration

```bash
NODE_ENV=production
BACKEND_PORT=3001
FRONTEND_PORT=3000

API_BASE_URL=http://backend:3001      # Docker Compose
API_BASE_URL=http://backend-service:3001  # Kubernetes
```

### ConfigMaps and Secrets

**Kubernetes ConfigMap** (`infrastructure/k8s/configmap.yaml`):
- Non-sensitive configuration
- Application settings
- Feature flags

**Kubernetes Secret** (`infrastructure/k8s/secret.yaml`):
- Database credentials
- API keys
- JWT secrets

## Database Seeding

### Automatic Seeding (Docker Compose)

Database is automatically seeded on first run via the `db-init` service.

### Manual Seeding

```bash
# Docker Compose
docker compose exec postgres /scripts/seed-data.sh

# Kubernetes
kubectl exec -it statefulset/postgres -n weather -- \
  bash -c "cd /scripts && ./seed-data.sh"
```

### Custom Seed Data

To add custom seed data:

1. Edit `scripts/seed-data.sh`
2. Add SQL INSERT statements
3. Or load from JSON files in `data/` directory

Example:

```bash
#!/bin/bash
# In seed-data.sh

# Load from JSON
cat /data/sample-geojson.json | \
  jq -r '.features[] | [.properties.name, .geometry.coordinates[0], .geometry.coordinates[1]] | @tsv' | \
  while IFS=$'\t' read -r name lon lat; do
    psql -c "INSERT INTO weather_stations (name, location) VALUES ('$name', ST_SetSRID(ST_MakePoint($lon, $lat), 4326));"
  done
```

## Upgrading

### Rolling Update (Kubernetes)

```bash
# Update image tag
kubectl set image deployment/backend \
  backend=your-registry/weather-backend:v2.0.0 \
  -n weather

# Monitor rollout
kubectl rollout status deployment/backend -n weather

# Rollback if needed
kubectl rollout undo deployment/backend -n weather
```

### Blue-Green Deployment

```bash
# Create new deployment with different label
kubectl apply -f backend-deployment-v2.yaml

# Test new version
kubectl port-forward deployment/backend-v2 8001:3001

# Switch traffic by updating service selector
kubectl patch service backend-service -n weather \
  -p '{"spec":{"selector":{"version":"v2"}}}'

# Delete old deployment
kubectl delete deployment backend -n weather
```

### Database Migrations

```bash
# Create migration script
cat > scripts/migrate-v2.sql <<EOF
ALTER TABLE weather_data ADD COLUMN visibility DOUBLE PRECISION;
CREATE INDEX idx_weather_data_visibility ON weather_data(visibility);
EOF

# Apply migration (Docker Compose)
docker compose exec postgres psql -U weather_user -d weather_db -f /scripts/migrate-v2.sql

# Apply migration (Kubernetes)
kubectl exec -it statefulset/postgres -n weather -- \
  psql -U weather_user -d weather_db -f /scripts/migrate-v2.sql
```

## Troubleshooting

### Services Not Starting

```bash
# Check logs
docker compose logs -f      # Docker Compose
kubectl logs -f deployment/backend -n weather  # Kubernetes

# Check resource constraints
kubectl describe pod <pod-name> -n weather
kubectl top pods -n weather
```

### Database Connection Issues

```bash
# Test PostgreSQL connection
docker compose exec backend nc -zv postgres 5432
kubectl exec -it deployment/backend -n weather -- nc -zv postgres-service 5432

# Check PostgreSQL logs
docker compose logs postgres
kubectl logs statefulset/postgres -n weather

# Verify credentials
docker compose exec postgres env | grep POSTGRES
kubectl get secret weather-secrets -n weather -o yaml
```

### Performance Issues

```bash
# Check resource usage
docker stats  # Docker Compose
kubectl top pods -n weather  # Kubernetes

# Check database connections
docker compose exec postgres psql -U weather_user -d weather_db \
  -c "SELECT count(*) FROM pg_stat_activity;"

# Check Redis memory
docker compose exec redis redis-cli INFO memory
```

### WebSocket Connection Issues

```bash
# Check WebSocket endpoint
wscat -c ws://localhost:3001/ws

# Verify sticky sessions (Kubernetes)
kubectl get service backend-service -n weather -o yaml | grep sessionAffinity
kubectl get ingress weather-ingress -n weather -o yaml | grep affinity
```

### Data Not Appearing

```bash
# Check if data is being written
docker compose exec postgres psql -U weather_user -d weather_db \
  -c "SELECT COUNT(*) FROM weather_data;"

# Check recent data
docker compose exec postgres psql -U weather_user -d weather_db \
  -c "SELECT * FROM weather_data ORDER BY time DESC LIMIT 10;"

# Check simulator logs
docker compose logs simulator
kubectl logs deployment/simulator -n weather
```

## Monitoring

### Health Checks

```bash
# Backend health
curl http://localhost:3001/health

# PostgreSQL health
docker compose exec postgres pg_isready -U weather_user
kubectl exec -it statefulset/postgres -n weather -- pg_isready

# Redis health
docker compose exec redis redis-cli ping
kubectl exec -it deployment/redis -n weather -- redis-cli ping
```

### Logs

```bash
# All services (Docker Compose)
docker compose logs -f

# Specific service
docker compose logs -f backend

# Kubernetes
kubectl logs -f deployment/backend -n weather
kubectl logs -f -l app=backend -n weather --all-containers=true
```

### Metrics

```bash
# View Prometheus metrics (if enabled)
kubectl port-forward svc/prometheus-server 9090:9090 -n monitoring
# Open: http://localhost:9090

# View Grafana dashboards (if enabled)
kubectl port-forward svc/grafana 3000:80 -n monitoring
# Open: http://localhost:3000
```

## Backup and Restore

### PostgreSQL Backup

```bash
# Backup (Docker Compose)
docker compose exec postgres pg_dump -U weather_user weather_db > backup.sql

# Backup (Kubernetes)
kubectl exec -it statefulset/postgres -n weather -- \
  pg_dump -U weather_user weather_db > backup.sql

# Automated backups with CronJob
kubectl apply -f - <<EOF
apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
  namespace: weather
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: backup
            image: postgres:16
            command:
            - sh
            - -c
            - pg_dump -U weather_user -h postgres-service weather_db > /backup/backup-$(date +%Y%m%d).sql
            volumeMounts:
            - name: backup
              mountPath: /backup
          restartPolicy: OnFailure
          volumes:
          - name: backup
            persistentVolumeClaim:
              claimName: backup-pvc
EOF
```

### PostgreSQL Restore

```bash
# Restore (Docker Compose)
docker compose exec -T postgres psql -U weather_user weather_db < backup.sql

# Restore (Kubernetes)
kubectl exec -i statefulset/postgres -n weather -- \
  psql -U weather_user weather_db < backup.sql
```

## Support

For additional support:
- Check [Architecture Documentation](./ARCHITECTURE.md)
- Review [Kubernetes README](./infrastructure/k8s/README.md)
- Check [Operational Runbooks](./RUNBOOKS.md)
- Open an issue on GitHub

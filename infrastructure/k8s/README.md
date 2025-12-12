# Kubernetes Deployment Guide

This directory contains Kubernetes manifests for deploying the Weather Service platform to a Kubernetes cluster.

## Architecture Overview

The Weather Service platform consists of:

- **Frontend**: React/Vue application serving the user interface
- **Backend**: Node.js API server with WebSocket support
- **Simulator**: Weather data generator for testing and development
- **PostgreSQL + TimescaleDB**: Time-series database for weather data
- **Redis**: Cache and pub/sub for real-time features

## Prerequisites

- Kubernetes cluster (v1.24+)
- `kubectl` CLI configured to access your cluster
- Helm 3+ (for cert-manager and ingress-nginx)
- Container registry access (Docker Hub, ECR, GCR, etc.)

## Quick Start

### 1. Build and Push Docker Images

```bash
# Build images
docker build -t your-registry/weather-frontend:latest -f frontend/Dockerfile .
docker build -t your-registry/weather-backend:latest -f backend/Dockerfile .
docker build -t your-registry/weather-simulator:latest -f simulator/Dockerfile .

# Push to registry
docker push your-registry/weather-frontend:latest
docker push your-registry/weather-backend:latest
docker push your-registry/weather-simulator:latest
```

### 2. Update Image References

Update the image references in the deployment manifests:
- `backend-deployment.yaml`
- `frontend-deployment.yaml`
- `simulator-deployment.yaml`

### 3. Configure Secrets

Edit `secret.yaml` and update the credentials:

```bash
# Generate secure passwords
POSTGRES_PASSWORD=$(openssl rand -base64 32)
REDIS_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)

# Update secret.yaml with these values
```

**Important**: In production, use a secrets management solution like:
- Kubernetes External Secrets Operator
- HashiCorp Vault
- AWS Secrets Manager / Azure Key Vault / GCP Secret Manager
- Sealed Secrets

### 4. Deploy to Kubernetes

```bash
# Create namespace
kubectl apply -f namespace.yaml

# Deploy ConfigMap and Secrets
kubectl apply -f configmap.yaml
kubectl apply -f secret.yaml

# Deploy PostgreSQL StatefulSet
kubectl apply -f postgres-statefulset.yaml

# Deploy Redis
kubectl apply -f redis-deployment.yaml

# Wait for databases to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n weather --timeout=300s
kubectl wait --for=condition=ready pod -l app=redis -n weather --timeout=300s

# Deploy application services
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f simulator-deployment.yaml

# Deploy Ingress
kubectl apply -f ingress.yaml
```

### 5. Verify Deployment

```bash
# Check all pods are running
kubectl get pods -n weather

# Check services
kubectl get svc -n weather

# Check ingress
kubectl get ingress -n weather

# View logs
kubectl logs -f deployment/backend -n weather
kubectl logs -f deployment/frontend -n weather
```

## Deployment Order

1. **Infrastructure**: namespace, configmap, secret
2. **Databases**: postgres-statefulset, redis-deployment
3. **Applications**: backend-deployment, frontend-deployment, simulator-deployment
4. **Networking**: ingress

## Configuration

### Environment Variables

Environment variables are managed through:
- `configmap.yaml`: Non-sensitive configuration
- `secret.yaml`: Sensitive data (passwords, API keys)

### Storage

- **PostgreSQL**: Uses StatefulSet with persistent volume (10Gi by default)
- **Redis**: Uses PersistentVolumeClaim (5Gi by default)

Update `storageClassName` in manifests based on your cluster's storage classes:

```bash
# List available storage classes
kubectl get storageclass
```

### Ingress Configuration

The `ingress.yaml` provides two options:

1. **Subdomain-based routing** (default):
   - Frontend: `weather.example.com`
   - Backend API: `api.weather.example.com`

2. **Path-based routing**:
   - Frontend: `weather.example.com/`
   - Backend API: `weather.example.com/api`
   - WebSocket: `weather.example.com/ws`

Update the `host` fields with your actual domain names.

### TLS/SSL Certificates

The ingress is configured for cert-manager with Let's Encrypt:

```bash
# Install cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Create ClusterIssuer
kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: your-email@example.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
      - http01:
          ingress:
            class: nginx
EOF
```

## Scaling

### Horizontal Pod Autoscaling

HPAs are configured for:
- **Backend**: 3-10 replicas (70% CPU / 80% memory)
- **Frontend**: 2-6 replicas (70% CPU / 80% memory)

```bash
# View HPA status
kubectl get hpa -n weather

# Manually scale (overrides HPA temporarily)
kubectl scale deployment backend --replicas=5 -n weather
```

### WebSocket Scaling with Sticky Sessions

The backend service and ingress are configured for WebSocket sticky sessions:

- **Service**: `sessionAffinity: ClientIP`
- **Ingress**: Cookie-based affinity with `weather-session` cookie

This ensures WebSocket connections are routed to the same pod.

### Database Scaling

**PostgreSQL**:
- Currently single-instance (1 replica)
- For HA, consider:
  - PostgreSQL Operator (Zalando, Crunchy Data)
  - Cloud-managed databases (RDS, Cloud SQL, Azure Database)
  - Patroni for automatic failover

**Redis**:
- Currently single-instance (1 replica)
- For HA, consider:
  - Redis Sentinel (3+ instances)
  - Redis Cluster
  - Cloud-managed Redis (ElastiCache, Cloud Memorystore)

See comments in `redis-deployment.yaml` for Redis Sentinel example.

## Monitoring & Observability

### Prometheus Metrics

Backend pods are annotated for Prometheus scraping:

```yaml
prometheus.io/scrape: "true"
prometheus.io/port: "9090"
prometheus.io/path: "/metrics"
```

Install Prometheus:

```bash
# Add Prometheus Helm repo
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Install Prometheus
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace
```

### Logging

View logs:

```bash
# All pods in namespace
kubectl logs -f -l app=backend -n weather --all-containers=true

# Specific pod
kubectl logs -f <pod-name> -n weather

# Previous pod instance
kubectl logs -f <pod-name> -n weather --previous
```

For centralized logging, consider:
- ELK Stack (Elasticsearch, Logstash, Kibana)
- EFK Stack (Elasticsearch, Fluentd, Kibana)
- Loki + Grafana
- Cloud-native solutions (CloudWatch, Stackdriver)

## Maintenance

### Database Migrations

Migrations run automatically when backend pods start. To run manually:

```bash
# Exec into backend pod
kubectl exec -it deployment/backend -n weather -- sh

# Run migration scripts
node scripts/migrate.js
```

### Database Backups

Backup PostgreSQL data:

```bash
# Create backup
kubectl exec -it statefulset/postgres -n weather -- \
  pg_dump -U weather_user weather_db > backup.sql

# Restore backup
kubectl exec -i statefulset/postgres -n weather -- \
  psql -U weather_user weather_db < backup.sql
```

For automated backups, consider:
- Kubernetes CronJobs
- Velero for cluster backups
- Cloud-managed database backups

### Rolling Updates

Deploy new versions:

```bash
# Update image
kubectl set image deployment/backend backend=your-registry/weather-backend:v2.0.0 -n weather

# Check rollout status
kubectl rollout status deployment/backend -n weather

# Rollback if needed
kubectl rollout undo deployment/backend -n weather
```

### Database Schema Updates

When updating the database schema:

1. Create a Kubernetes Job for migrations
2. Run job before deploying new backend version
3. Use database migration tools (Flyway, Liquibase, Knex)

## Troubleshooting

### Pods not starting

```bash
# Check pod status
kubectl get pods -n weather

# Describe pod for events
kubectl describe pod <pod-name> -n weather

# Check logs
kubectl logs <pod-name> -n weather
```

### Database connection issues

```bash
# Check if PostgreSQL is ready
kubectl exec -it statefulset/postgres -n weather -- \
  pg_isready -U weather_user -d weather_db

# Test connection from backend pod
kubectl exec -it deployment/backend -n weather -- \
  nc -zv postgres-service 5432
```

### Ingress not working

```bash
# Check ingress status
kubectl describe ingress weather-ingress -n weather

# Check ingress controller logs
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller
```

### Performance issues

```bash
# Check resource usage
kubectl top pods -n weather
kubectl top nodes

# Check HPA status
kubectl get hpa -n weather

# Check pod events
kubectl get events -n weather --sort-by='.lastTimestamp'
```

## Production Checklist

- [ ] Update all passwords and secrets
- [ ] Configure TLS certificates
- [ ] Set up monitoring (Prometheus/Grafana)
- [ ] Configure centralized logging
- [ ] Set up automated backups
- [ ] Configure resource limits and requests
- [ ] Set up network policies
- [ ] Configure pod disruption budgets
- [ ] Set up alerting (Alertmanager)
- [ ] Document runbooks
- [ ] Test disaster recovery procedures
- [ ] Configure RBAC and security policies
- [ ] Set up CI/CD pipelines
- [ ] Load testing and performance tuning

## Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [TimescaleDB on Kubernetes](https://docs.timescale.com/self-hosted/latest/install/installation-kubernetes/)
- [Redis on Kubernetes](https://redis.io/docs/management/scaling/)
- [NGINX Ingress Controller](https://kubernetes.github.io/ingress-nginx/)
- [cert-manager Documentation](https://cert-manager.io/docs/)

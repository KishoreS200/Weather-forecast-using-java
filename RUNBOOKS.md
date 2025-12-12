# Operational Runbooks

Quick reference guides for common operational tasks and incident response.

## Table of Contents

- [Monitoring and Alerting](#monitoring-and-alerting)
- [Incident Response](#incident-response)
- [Common Issues](#common-issues)
- [Maintenance Tasks](#maintenance-tasks)
- [Performance Tuning](#performance-tuning)

## Monitoring and Alerting

### Key Metrics to Monitor

#### Application Metrics

- **Backend API**
  - Request rate (requests/second)
  - Response time (p50, p95, p99)
  - Error rate (%)
  - Active WebSocket connections
  - CPU and memory usage

- **Frontend**
  - Page load time
  - Time to interactive
  - JavaScript errors
  - API call latency

- **Simulator**
  - Data generation rate
  - Queue depth
  - Processing latency

#### Infrastructure Metrics

- **PostgreSQL**
  - Active connections
  - Query duration (p95, p99)
  - Cache hit ratio
  - Disk I/O
  - Replication lag (if HA)
  - Table/index bloat

- **Redis**
  - Memory usage
  - Hit rate
  - Connected clients
  - Commands/sec
  - Evicted keys

- **Kubernetes**
  - Pod status and restarts
  - Resource utilization (CPU, memory)
  - Node health
  - Network throughput
  - Persistent volume usage

### Alert Thresholds

```yaml
# Example alert rules (Prometheus)
groups:
  - name: weather-alerts
    rules:
      # High error rate
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High error rate detected"
      
      # High API latency
      - alert: HighAPILatency
        expr: histogram_quantile(0.95, http_request_duration_seconds) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "API response time is high"
      
      # Database connection pool exhausted
      - alert: DatabasePoolExhausted
        expr: pg_stat_database_numbackends / pg_settings_max_connections > 0.8
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Database connection pool near limit"
      
      # High memory usage
      - alert: HighMemoryUsage
        expr: container_memory_usage_bytes / container_spec_memory_limit_bytes > 0.9
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Container memory usage is high"
      
      # Pod not ready
      - alert: PodNotReady
        expr: kube_pod_status_ready{condition="false"} > 0
        for: 10m
        labels:
          severity: critical
        annotations:
          summary: "Pod is not ready"
```

### Logging Strategy

**Log Levels:**
- **ERROR**: Application errors, exceptions
- **WARN**: Recoverable issues, degraded performance
- **INFO**: Important business events
- **DEBUG**: Detailed diagnostic information (dev/staging only)

**Log Format:**
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "INFO",
  "service": "backend",
  "message": "Weather data received",
  "context": {
    "stationId": "WS-001",
    "temperature": 22.5,
    "requestId": "abc-123"
  }
}
```

**Log Aggregation:**
- Use centralized logging (ELK, Loki, CloudWatch)
- Retain logs for 30 days minimum
- Index by service, level, timestamp
- Set up log-based alerts for critical errors

## Incident Response

### Severity Levels

- **SEV1 (Critical)**: Complete service outage, data loss
- **SEV2 (High)**: Major functionality broken, significant user impact
- **SEV3 (Medium)**: Minor functionality broken, workaround available
- **SEV4 (Low)**: Minor issues, no user impact

### Incident Response Process

1. **Detect**: Alert triggers or user report
2. **Acknowledge**: On-call engineer acknowledges
3. **Assess**: Determine severity and scope
4. **Mitigate**: Immediate actions to restore service
5. **Resolve**: Fix root cause
6. **Post-Mortem**: Document lessons learned

### Emergency Contacts

```
On-Call Engineer: [Pagerduty/Opsgenie]
Engineering Lead: [Contact]
DevOps Team: [Slack Channel]
Database Admin: [Contact]
```

## Common Issues

### 1. Backend Service Not Responding

**Symptoms:**
- 502/504 errors from load balancer
- Health check failures
- Timeout errors

**Diagnosis:**
```bash
# Check pod status
kubectl get pods -n weather -l app=backend

# Check logs
kubectl logs -f deployment/backend -n weather --tail=100

# Check resource usage
kubectl top pods -n weather -l app=backend

# Check events
kubectl get events -n weather --sort-by='.lastTimestamp' | grep backend
```

**Resolution:**
1. Check if pods are running and ready
2. If OOMKilled, increase memory limits
3. If CrashLoopBackOff, check logs for errors
4. If database connection issues, verify credentials and connectivity
5. Restart deployment if needed:
   ```bash
   kubectl rollout restart deployment/backend -n weather
   ```

### 2. Database Connection Pool Exhausted

**Symptoms:**
- "Too many connections" errors
- Slow API responses
- Connection timeout errors

**Diagnosis:**
```bash
# Check active connections
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT count(*) FROM pg_stat_activity;"

# Check connection limits
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SHOW max_connections;"

# Identify long-running queries
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT pid, usename, query, state, query_start 
   FROM pg_stat_activity 
   WHERE state != 'idle' 
   ORDER BY query_start;"
```

**Resolution:**
1. Increase `max_connections` in PostgreSQL config
2. Optimize slow queries
3. Kill idle connections:
   ```sql
   SELECT pg_terminate_backend(pid) 
   FROM pg_stat_activity 
   WHERE state = 'idle in transaction' 
   AND query_start < NOW() - INTERVAL '5 minutes';
   ```
4. Increase connection pool in backend configuration
5. Scale backend horizontally to distribute load

### 3. High Memory Usage (Redis)

**Symptoms:**
- Redis evicting keys
- Slow cache responses
- OOM errors

**Diagnosis:**
```bash
# Check Redis memory usage
docker compose exec redis redis-cli INFO memory

# Check key distribution
docker compose exec redis redis-cli --bigkeys

# Check eviction stats
docker compose exec redis redis-cli INFO stats | grep evicted
```

**Resolution:**
1. Increase Redis memory limit
2. Adjust eviction policy:
   ```bash
   redis-cli CONFIG SET maxmemory-policy allkeys-lru
   ```
3. Clear cache if needed:
   ```bash
   redis-cli FLUSHDB
   ```
4. Reduce cache TTLs for less critical data
5. Consider Redis cluster for larger datasets

### 4. TimescaleDB Query Performance Degraded

**Symptoms:**
- Slow API responses for historical data
- High database CPU usage
- Query timeouts

**Diagnosis:**
```bash
# Check slow queries
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT query, calls, total_time, mean_time 
   FROM pg_stat_statements 
   ORDER BY mean_time DESC 
   LIMIT 10;"

# Check table sizes
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT schemaname, tablename, 
   pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
   FROM pg_tables 
   WHERE schemaname = 'public' 
   ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;"

# Check index usage
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read 
   FROM pg_stat_user_indexes 
   ORDER BY idx_scan ASC;"
```

**Resolution:**
1. Add missing indexes
2. Run ANALYZE to update statistics:
   ```sql
   ANALYZE weather_data;
   ```
3. Enable compression on old chunks:
   ```sql
   SELECT compress_chunk(i) 
   FROM show_chunks('weather_data', older_than => INTERVAL '30 days') i;
   ```
4. Verify continuous aggregates are being used
5. Adjust chunk interval if needed

### 5. WebSocket Connections Dropping

**Symptoms:**
- Frontend shows "Disconnected"
- Real-time updates not working
- WebSocket errors in logs

**Diagnosis:**
```bash
# Check WebSocket connections
kubectl logs -f deployment/backend -n weather | grep -i websocket

# Check load balancer timeout settings
kubectl describe ingress weather-ingress -n weather | grep timeout

# Test WebSocket connection
wscat -c ws://your-domain.com/ws
```

**Resolution:**
1. Increase ingress timeout:
   ```yaml
   nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
   ```
2. Verify sticky sessions are configured
3. Check for network issues between client and server
4. Ensure WebSocket upgrade headers are passed through
5. Monitor connection count and limits

### 6. Disk Space Exhausted

**Symptoms:**
- Write failures
- Pod evictions
- Application crashes

**Diagnosis:**
```bash
# Check PVC usage
kubectl exec -it statefulset/postgres -n weather -- df -h

# Check large files
kubectl exec -it statefulset/postgres -n weather -- \
  du -h /var/lib/postgresql/data | sort -rh | head -20

# Check logs taking space
kubectl exec -it deployment/backend -n weather -- du -h /var/log
```

**Resolution:**
1. Expand PVC if using cloud provider:
   ```bash
   kubectl patch pvc postgres-storage-postgres-0 -n weather \
     -p '{"spec":{"resources":{"requests":{"storage":"20Gi"}}}}'
   ```
2. Clean up old WAL files (PostgreSQL)
3. Run retention policies:
   ```sql
   CALL run_job((SELECT job_id FROM timescaledb_information.jobs WHERE proc_name = 'policy_retention'));
   ```
4. Clear old logs
5. Set up log rotation

## Maintenance Tasks

### Daily

- [ ] Review monitoring dashboards
- [ ] Check alert notifications
- [ ] Review error logs
- [ ] Verify backups completed

### Weekly

- [ ] Review performance metrics trends
- [ ] Check disk space usage
- [ ] Review security scan results
- [ ] Update documentation if needed

### Monthly

- [ ] Review and optimize slow queries
- [ ] Check for security updates
- [ ] Review and update alert thresholds
- [ ] Capacity planning review
- [ ] Test disaster recovery procedures

### Quarterly

- [ ] Security audit
- [ ] Performance load testing
- [ ] Dependency updates
- [ ] Architecture review
- [ ] Cost optimization review

## Performance Tuning

### Backend API Optimization

```javascript
// Use connection pooling
const pool = new Pool({
  min: 2,
  max: 10,
  idleTimeoutMillis: 30000,
});

// Implement caching
const cache = new Redis();
async function getWeatherData(stationId) {
  const cached = await cache.get(`weather:${stationId}`);
  if (cached) return JSON.parse(cached);
  
  const data = await db.query('SELECT * FROM weather_data WHERE station_id = $1', [stationId]);
  await cache.setex(`weather:${stationId}`, 300, JSON.stringify(data));
  return data;
}

// Use batch operations
async function insertBatch(records) {
  const query = format(
    'INSERT INTO weather_data (time, station_id, temperature) VALUES %L',
    records.map(r => [r.time, r.stationId, r.temperature])
  );
  await db.query(query);
}
```

### TimescaleDB Optimization

```sql
-- Optimize chunk interval
SELECT set_chunk_time_interval('weather_data', INTERVAL '7 days');

-- Add compression
ALTER TABLE weather_data SET (
  timescaledb.compress,
  timescaledb.compress_segmentby = 'station_id'
);

SELECT add_compression_policy('weather_data', INTERVAL '7 days');

-- Use continuous aggregates
CREATE MATERIALIZED VIEW weather_hourly
WITH (timescaledb.continuous) AS
SELECT
  time_bucket('1 hour', time) AS hour,
  station_id,
  AVG(temperature) AS avg_temp
FROM weather_data
GROUP BY hour, station_id;

-- Add refresh policy
SELECT add_continuous_aggregate_policy('weather_hourly',
  start_offset => INTERVAL '3 hours',
  end_offset => INTERVAL '1 hour',
  schedule_interval => INTERVAL '1 hour'
);

-- Partition by station for high-cardinality data
CREATE TABLE weather_data (
  time TIMESTAMPTZ NOT NULL,
  station_id INTEGER NOT NULL,
  temperature DOUBLE PRECISION
) PARTITION BY HASH (station_id);

-- Create indexes
CREATE INDEX idx_station_time ON weather_data (station_id, time DESC);
CREATE INDEX idx_temperature ON weather_data (temperature) WHERE temperature IS NOT NULL;
```

### Redis Optimization

```bash
# Use appropriate data structures
# Lists for queues
LPUSH weather:queue "{data}"
RPOP weather:queue

# Hashes for objects
HSET weather:station:123 temperature 22.5 humidity 65

# Sorted sets for time-series
ZADD weather:recent 1705318800 "station:123:temp:22.5"

# Set memory limit and eviction policy
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru

# Use pipelining for bulk operations
redis-cli --pipe < commands.txt

# Monitor slow commands
redis-cli SLOWLOG GET 10
```

### 3D Visualization Optimization

```javascript
// Implement LOD (Level of Detail)
const lod = new THREE.LOD();
lod.addLevel(highDetailMesh, 0);
lod.addLevel(mediumDetailMesh, 50);
lod.addLevel(lowDetailMesh, 100);

// Use instanced rendering for repeated objects
const geometry = new THREE.SphereGeometry(1, 32, 32);
const material = new THREE.MeshBasicMaterial();
const mesh = new THREE.InstancedMesh(geometry, material, 1000);

// Implement frustum culling
mesh.frustumCulled = true;

// Use texture atlases
const textureAtlas = new THREE.TextureLoader().load('atlas.png');

// Optimize draw calls
renderer.sortObjects = true;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Implement progressive loading
async function loadData() {
  // Load overview data first
  const overviewData = await fetchOverview();
  renderOverview(overviewData);
  
  // Load detailed data on demand
  const detailedData = await fetchDetailed();
  renderDetailed(detailedData);
}
```

## Disaster Recovery

### Full System Recovery

```bash
# 1. Restore PostgreSQL from backup
kubectl exec -i statefulset/postgres -n weather -- \
  psql -U weather_user weather_db < backup.sql

# 2. Restart all services
kubectl rollout restart deployment/backend -n weather
kubectl rollout restart deployment/frontend -n weather
kubectl rollout restart deployment/simulator -n weather

# 3. Verify data integrity
kubectl exec -it statefulset/postgres -n weather -- \
  psql -U weather_user -d weather_db -c "SELECT COUNT(*) FROM weather_data;"

# 4. Test critical paths
curl https://weather.example.com/health
curl https://api.weather.example.com/api/weather

# 5. Monitor for issues
kubectl get events -n weather --watch
```

### Database Corruption Recovery

```bash
# 1. Take snapshot of current state
kubectl exec -it statefulset/postgres -n weather -- \
  pg_dump -U weather_user weather_db > corrupted_backup.sql

# 2. Attempt repair
kubectl exec -it statefulset/postgres -n weather -- \
  reindexdb -U weather_user -d weather_db

# 3. If repair fails, restore from last good backup
kubectl exec -i statefulset/postgres -n weather -- \
  dropdb -U weather_user weather_db
kubectl exec -i statefulset/postgres -n weather -- \
  createdb -U weather_user weather_db
kubectl exec -i statefulset/postgres -n weather -- \
  psql -U weather_user weather_db < last_good_backup.sql

# 4. Run database migrations to current schema
kubectl exec -i statefulset/postgres -n weather -- \
  psql -U weather_user weather_db < migrations/*.sql
```

## Contact and Escalation

- **Level 1 (On-Call Engineer)**: Initial response, basic troubleshooting
- **Level 2 (Engineering Lead)**: Complex issues, architecture decisions
- **Level 3 (Database Admin)**: Database-specific issues
- **Level 4 (External Vendor)**: Cloud provider, third-party service issues

**Escalation Criteria:**
- Issue not resolved within 30 minutes
- Data loss or security incident
- Multiple systems affected
- Customer-facing impact > 15 minutes

# Weather Service - Architecture Documentation

## System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOBILE[Mobile App]
    end
    
    subgraph "Load Balancer & Ingress"
        LB[Load Balancer / Ingress]
        SSL[SSL/TLS Termination]
    end
    
    subgraph "Application Layer"
        FE[Frontend Service<br/>React/Vue<br/>3D Visualization]
        BE[Backend Service<br/>Node.js + Express<br/>REST API + WebSocket]
        SIM[Weather Simulator<br/>Data Generator]
    end
    
    subgraph "Cache Layer"
        REDIS[(Redis<br/>Cache & Pub/Sub)]
    end
    
    subgraph "Data Layer"
        PG[(PostgreSQL<br/>TimescaleDB<br/>Time-Series Data)]
    end
    
    subgraph "External Services"
        NOAA[NOAA Weather API]
        WEATHER[Weather APIs]
    end
    
    WEB -->|HTTPS| LB
    MOBILE -->|HTTPS| LB
    LB --> SSL
    SSL --> FE
    SSL --> BE
    
    FE -->|REST API| BE
    FE -->|WebSocket| BE
    SIM -->|Generate Data| BE
    
    BE -->|Read/Write| REDIS
    BE -->|Query| PG
    SIM -->|Write| PG
    
    BE -->|Fetch Data| NOAA
    BE -->|Fetch Data| WEATHER
    
    style FE fill:#61dafb
    style BE fill:#68a063
    style SIM fill:#ffd700
    style PG fill:#336791
    style REDIS fill:#dc382d
```

## Component Overview

### Frontend Service

**Technology Stack:**
- React/Vue.js framework
- WebGL/Three.js for 3D weather visualization
- WebSocket client for real-time updates
- Leaflet/Mapbox for 2D mapping

**Responsibilities:**
- User interface and interaction
- Real-time data visualization
- 3D weather model rendering
- Historical data charts
- Alert notifications

**API Endpoints:**
- `/` - Main application
- `/weather` - Weather dashboard
- `/stations` - Station map
- `/analytics` - Data analytics

### Backend Service

**Technology Stack:**
- Node.js + Express
- WebSocket (Socket.io/ws)
- PostgreSQL client (pg/knex)
- Redis client (ioredis)
- TimescaleDB queries

**Responsibilities:**
- REST API endpoints
- WebSocket server for real-time updates
- Business logic and data validation
- Authentication and authorization
- External API integration
- Data aggregation and analytics

**API Endpoints:**
```
GET    /health                    - Health check
GET    /api/weather              - Current weather data
GET    /api/weather/station/:id  - Station-specific data
GET    /api/weather/history      - Historical data
POST   /api/weather              - Submit weather data
GET    /api/stations             - List weather stations
GET    /api/telemetry            - Telemetry events
WS     /ws                       - WebSocket connection
```

### Weather Simulator

**Technology Stack:**
- Node.js/Python
- Mathematical models for weather simulation
- Configurable data generation

**Responsibilities:**
- Generate synthetic weather data
- Simulate multiple weather stations
- Create test scenarios
- Inject telemetry events
- Performance testing data

### PostgreSQL + TimescaleDB

**Schema:**

```sql
-- Weather Stations
CREATE TABLE weather_stations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Weather Data (Hypertable)
CREATE TABLE weather_data (
    time TIMESTAMPTZ NOT NULL,
    station_id INTEGER REFERENCES weather_stations(id),
    temperature DOUBLE PRECISION,
    humidity DOUBLE PRECISION,
    pressure DOUBLE PRECISION,
    wind_speed DOUBLE PRECISION,
    wind_direction INTEGER,
    precipitation DOUBLE PRECISION,
    metadata JSONB DEFAULT '{}'
);

SELECT create_hypertable('weather_data', 'time');

-- Telemetry Events (Hypertable)
CREATE TABLE telemetry_events (
    time TIMESTAMPTZ NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    source VARCHAR(255) NOT NULL,
    data JSONB NOT NULL,
    metadata JSONB DEFAULT '{}'
);

SELECT create_hypertable('telemetry_events', 'time');

-- Continuous Aggregate for Hourly Averages
CREATE MATERIALIZED VIEW weather_data_hourly
WITH (timescaledb.continuous) AS
SELECT
    time_bucket('1 hour', time) AS bucket,
    station_id,
    AVG(temperature) AS avg_temperature,
    AVG(humidity) AS avg_humidity,
    AVG(pressure) AS avg_pressure,
    AVG(wind_speed) AS avg_wind_speed,
    SUM(precipitation) AS total_precipitation
FROM weather_data
GROUP BY bucket, station_id;
```

**Optimizations:**
- Hypertables for time-series data
- Continuous aggregates for pre-computed rollups
- Compression policies for old data
- Retention policies for automatic cleanup
- PostGIS indexes for spatial queries

### Redis

**Use Cases:**
- Session management
- Query result caching
- Pub/Sub for real-time events
- Rate limiting
- WebSocket connection tracking

**Data Structures:**
```
# Cache
weather:station:123 -> {JSON data}
weather:latest -> {JSON data}

# Pub/Sub
channel:weather:updates -> real-time events
channel:alerts -> weather alerts

# Rate Limiting
ratelimit:api:192.168.1.1 -> request count

# Sessions
session:user:abc123 -> {user session}
```

## Data Flow

### Real-Time Weather Update Flow

```mermaid
sequenceDiagram
    participant SIM as Simulator
    participant BE as Backend
    participant REDIS as Redis
    participant PG as PostgreSQL
    participant WS as WebSocket Clients
    
    SIM->>BE: POST /api/weather (new data)
    BE->>PG: INSERT INTO weather_data
    BE->>REDIS: PUBLISH weather:updates
    BE->>REDIS: SET cache:latest
    REDIS->>BE: Pub/Sub notification
    BE->>WS: Broadcast to connected clients
    WS->>WS: Update UI in real-time
```

### Historical Data Query Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as Backend
    participant REDIS as Redis
    participant PG as PostgreSQL
    
    FE->>BE: GET /api/weather/history
    BE->>REDIS: Check cache
    alt Cache Hit
        REDIS->>BE: Return cached data
        BE->>FE: Return data
    else Cache Miss
        BE->>PG: Query hypertable
        PG->>BE: Return time-series data
        BE->>REDIS: SET cache
        BE->>FE: Return data
    end
```

## Deployment Architecture

### Docker Compose (Development)

```
┌─────────────────────────────────────────┐
│           Docker Network                │
│                                         │
│  ┌──────────┐  ┌──────────┐           │
│  │ Frontend │  │ Backend  │           │
│  │  :3000   │  │  :3001   │           │
│  └─────┬────┘  └────┬─────┘           │
│        │            │                  │
│        │      ┌─────┴─────┐           │
│        │      │ Simulator │           │
│        │      │   :3002   │           │
│        │      └─────┬─────┘           │
│        │            │                  │
│   ┌────┴────────────┴─────┐           │
│   │                        │           │
│   ▼                        ▼           │
│ ┌──────────┐         ┌─────────┐      │
│ │  Redis   │         │Postgres │      │
│ │  :6379   │         │ :5432   │      │
│ └──────────┘         └─────────┘      │
└─────────────────────────────────────────┘
```

### Kubernetes (Production)

```
┌─────────────────────────────────────────────────────────┐
│                    Kubernetes Cluster                    │
│                                                           │
│  ┌────────────────────────────────────────────────────┐ │
│  │              Ingress Controller                     │ │
│  │         (NGINX / AWS ALB / GCP LB)                 │ │
│  └──────┬─────────────────────────┬───────────────────┘ │
│         │                         │                      │
│  ┌──────▼──────┐          ┌──────▼──────┐              │
│  │  Frontend   │          │   Backend   │              │
│  │ Deployment  │          │ Deployment  │              │
│  │ (2-6 pods)  │          │ (3-10 pods) │              │
│  └─────────────┘          └──────┬──────┘              │
│                                   │                      │
│                           ┌───────┴──────┐              │
│                           │  Simulator   │              │
│                           │ Deployment   │              │
│                           │   (1 pod)    │              │
│                           └───────┬──────┘              │
│                                   │                      │
│         ┌─────────────────────────┴──────────────┐      │
│         │                                         │      │
│   ┌─────▼──────┐                        ┌────────▼───┐  │
│   │   Redis    │                        │ PostgreSQL │  │
│   │ Deployment │                        │StatefulSet │  │
│   │  (1 pod)   │                        │  (1 pod)   │  │
│   └────────────┘                        └────────────┘  │
│         │                                      │         │
│   ┌─────▼──────┐                        ┌─────▼──────┐ │
│   │ Redis PVC  │                        │ Postgres   │ │
│   │   (5Gi)    │                        │    PVC     │ │
│   └────────────┘                        │   (10Gi)   │ │
│                                         └────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## Scaling Strategy

### Horizontal Scaling

**Frontend:**
- Stateless application
- Scales easily with load balancer
- 2-6 replicas typical
- CDN for static assets

**Backend:**
- Mostly stateless (except WebSocket state)
- WebSocket sticky sessions required
- 3-10 replicas typical
- Session affinity via cookies

**Simulator:**
- Single instance typically sufficient
- Can scale for load testing

### Vertical Scaling

**PostgreSQL:**
- CPU for query processing
- Memory for query cache
- Storage for data volume

**Redis:**
- Memory-bound
- Typically small CPU footprint

### Database Partitioning

**TimescaleDB Hypertables:**
- Automatic time-based chunking
- Default: 7-day chunks
- Compression on old chunks
- Retention policies

```sql
-- Set chunk interval
SELECT set_chunk_time_interval('weather_data', INTERVAL '7 days');

-- Enable compression
ALTER TABLE weather_data SET (
  timescaledb.compress,
  timescaledb.compress_segmentby = 'station_id'
);

-- Add compression policy
SELECT add_compression_policy('weather_data', INTERVAL '30 days');

-- Add retention policy
SELECT add_retention_policy('weather_data', INTERVAL '90 days');
```

## Performance Optimization

### Caching Strategy

1. **Application-level caching** (Redis)
   - Latest weather data: 5-minute TTL
   - Station metadata: 1-hour TTL
   - Historical aggregates: 1-hour TTL

2. **Database-level caching**
   - PostgreSQL shared_buffers
   - TimescaleDB continuous aggregates
   - Query result cache

3. **CDN caching** (Frontend)
   - Static assets: Long TTL
   - API responses: Short TTL

### Query Optimization

```sql
-- Use continuous aggregates for common queries
SELECT * FROM weather_data_hourly
WHERE bucket >= NOW() - INTERVAL '24 hours';

-- Use time_bucket for ad-hoc aggregations
SELECT
  time_bucket('5 minutes', time) as bucket,
  AVG(temperature) as avg_temp
FROM weather_data
WHERE time > NOW() - INTERVAL '1 hour'
GROUP BY bucket;

-- Use indexes for station lookups
CREATE INDEX idx_weather_data_station_time 
ON weather_data (station_id, time DESC);
```

### 3D Visualization Optimization

1. **Level of Detail (LOD)**
   - Reduce polygon count for distant objects
   - Progressive loading

2. **Data Decimation**
   - Fetch less data for overview
   - Detailed data on zoom

3. **WebGL Best Practices**
   - Batch rendering
   - Frustum culling
   - Texture atlases

## Security Considerations

### Network Security
- TLS/SSL for all connections
- Network policies in Kubernetes
- Private subnets for databases

### Authentication & Authorization
- JWT tokens for API access
- Role-based access control (RBAC)
- API key authentication for external services

### Data Security
- Encryption at rest (database volumes)
- Encryption in transit (TLS)
- Secrets management (Kubernetes secrets, external secrets)

### Rate Limiting
- Per-IP rate limiting in Ingress
- Per-user rate limiting in backend
- Redis-based rate limiting

## Monitoring & Observability

### Metrics
- Prometheus for metrics collection
- Grafana for visualization
- Custom business metrics

### Logging
- Structured JSON logging
- Centralized log aggregation (ELK/EFK/Loki)
- Log levels per environment

### Tracing
- OpenTelemetry integration
- Distributed tracing
- Performance profiling

### Alerts
- Alertmanager for alert routing
- On-call rotation
- Incident response runbooks

## Disaster Recovery

### Backup Strategy
- PostgreSQL: Daily full backups, WAL archiving
- Redis: RDB snapshots
- Configuration: Git repository

### Recovery Procedures
- Database restore from backup
- Kubernetes manifest re-application
- DNS failover

### High Availability
- Multi-replica deployments
- Database replication (future)
- Multi-region deployment (future)

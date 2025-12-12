# Data & Seeding Guide

This document describes the data structures, seeding process, and dataset management for the Weather Service platform.

## Sample Datasets

### GeoJSON Weather Stations

**File**: `data/sample-geojson.json`

Contains geographic data for weather stations with their locations and current readings:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "Weather Station 1",
        "temperature": 22.5,
        "humidity": 65,
        "pressure": 1013.2
      },
      "geometry": {
        "type": "Point",
        "coordinates": [-73.935242, 40.73061]  // [longitude, latitude]
      }
    }
  ]
}
```

**Usage**:
- Visualize station locations on 2D maps (Leaflet/Mapbox)
- Spatial queries with PostGIS
- Initial station setup and testing

### Telemetry Events

**File**: `data/sample-telemetry.json`

Contains sample telemetry events for weather updates and system monitoring:

```json
[
  {
    "timestamp": "2024-01-15T10:30:00Z",
    "eventType": "weather",
    "source": "weather-station-1",
    "data": {
      "temperature": 22.5,
      "humidity": 65,
      "pressure": 1013.2,
      "windSpeed": 12.3,
      "windDirection": 180,
      "precipitation": 0,
      "location": {
        "latitude": 40.73061,
        "longitude": -73.935242
      }
    },
    "metadata": {
      "stationId": "WS-001",
      "region": "Northeast"
    }
  }
]
```

**Event Types**:
- `weather`: Weather data updates
- `system`: System telemetry and health metrics
- `alert`: Weather alerts and warnings

## Database Schema

### Weather Stations

```sql
CREATE TABLE weather_stations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,  -- PostGIS geographic point
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_weather_stations_location 
ON weather_stations USING GIST (location);
```

### Weather Data (Hypertable)

```sql
CREATE TABLE weather_data (
    time TIMESTAMPTZ NOT NULL,
    station_id INTEGER REFERENCES weather_stations(id),
    temperature DOUBLE PRECISION,    -- Celsius
    humidity DOUBLE PRECISION,       -- Percentage (0-100)
    pressure DOUBLE PRECISION,       -- hPa
    wind_speed DOUBLE PRECISION,     -- m/s
    wind_direction INTEGER,          -- Degrees (0-360)
    precipitation DOUBLE PRECISION,  -- mm
    metadata JSONB DEFAULT '{}'
);

-- Convert to TimescaleDB hypertable
SELECT create_hypertable('weather_data', 'time');

-- Create indexes
CREATE INDEX idx_weather_data_station_time 
ON weather_data (station_id, time DESC);
```

### Telemetry Events (Hypertable)

```sql
CREATE TABLE telemetry_events (
    time TIMESTAMPTZ NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    source VARCHAR(255) NOT NULL,
    data JSONB NOT NULL,
    metadata JSONB DEFAULT '{}'
);

SELECT create_hypertable('telemetry_events', 'time');

CREATE INDEX idx_telemetry_events_type_time 
ON telemetry_events (event_type, time DESC);
```

## Automatic Seeding

### Docker Compose

Database seeding happens automatically via the `db-init` service:

```yaml
db-init:
  image: timescale/timescaledb:latest-pg16
  volumes:
    - ./scripts:/scripts:ro
    - ./data:/data:ro
  command: >
    sh -c "
      /scripts/init-db.sh &&
      /scripts/seed-data.sh
    "
  depends_on:
    postgres:
      condition: service_healthy
```

**What gets seeded:**
1. Database extensions (TimescaleDB, PostGIS)
2. Schema creation (tables, hypertables, indexes)
3. Continuous aggregates and policies
4. Sample weather stations (2 stations)
5. Sample weather data (1000 data points)
6. Sample telemetry events

### Kubernetes

For Kubernetes, database initialization happens via init scripts mounted in the PostgreSQL pod.

Manual seeding:

```bash
kubectl exec -it statefulset/postgres -n weather -- \
  bash -c "cd /scripts && ./init-db.sh && ./seed-data.sh"
```

## Manual Seeding

### Seed Weather Stations

```bash
# Docker Compose
docker compose exec postgres psql -U weather_user -d weather_db <<EOF
INSERT INTO weather_stations (name, location, metadata)
VALUES 
  ('New York Station', ST_SetSRID(ST_MakePoint(-73.935242, 40.73061), 4326), '{"region": "Northeast"}'::jsonb),
  ('London Station', ST_SetSRID(ST_MakePoint(-0.127758, 51.507351), 4326), '{"region": "Europe"}'::jsonb);
EOF
```

### Seed Weather Data

```bash
# Generate random weather data for last 7 days
docker compose exec postgres psql -U weather_user -d weather_db <<EOF
INSERT INTO weather_data (time, station_id, temperature, humidity, pressure, wind_speed, wind_direction, precipitation)
SELECT 
  NOW() - (random() * INTERVAL '7 days') as time,
  (random() * 1 + 1)::INTEGER as station_id,
  (random() * 40 - 10)::DOUBLE PRECISION as temperature,
  (random() * 100)::DOUBLE PRECISION as humidity,
  (950 + random() * 100)::DOUBLE PRECISION as pressure,
  (random() * 30)::DOUBLE PRECISION as wind_speed,
  (random() * 360)::INTEGER as wind_direction,
  (random() * 10)::DOUBLE PRECISION as precipitation
FROM generate_series(1, 10000);
EOF
```

### Seed from JSON Files

```bash
# Load GeoJSON
cat data/sample-geojson.json | \
  jq -r '.features[] | [.properties.name, .geometry.coordinates[0], .geometry.coordinates[1]] | @tsv' | \
  while IFS=$'\t' read -r name lon lat; do
    docker compose exec -T postgres psql -U weather_user -d weather_db -c \
      "INSERT INTO weather_stations (name, location) VALUES ('$name', ST_SetSRID(ST_MakePoint($lon, $lat), 4326)) ON CONFLICT DO NOTHING;"
  done

# Load telemetry events
cat data/sample-telemetry.json | \
  jq -c '.[]' | \
  while read -r event; do
    docker compose exec -T postgres psql -U weather_user -d weather_db -c \
      "INSERT INTO telemetry_events (time, event_type, source, data) VALUES (
        '$(echo $event | jq -r .timestamp)',
        '$(echo $event | jq -r .eventType)',
        '$(echo $event | jq -r .source)',
        '$(echo $event | jq -c .data)'
      ) ON CONFLICT DO NOTHING;"
  done
```

## Custom Datasets

### Adding Your Own Data

1. **Create JSON file** in `data/` directory:

```json
// data/custom-stations.json
{
  "stations": [
    {
      "name": "Custom Station 1",
      "longitude": -122.4194,
      "latitude": 37.7749,
      "metadata": {
        "region": "West Coast",
        "elevation": 52
      }
    }
  ]
}
```

2. **Create seed script** in `scripts/`:

```bash
#!/bin/bash
# scripts/seed-custom.sh

set -e

echo "Loading custom stations..."

cat /data/custom-stations.json | jq -r '.stations[] | @json' | \
  while read -r station; do
    NAME=$(echo $station | jq -r .name)
    LON=$(echo $station | jq -r .longitude)
    LAT=$(echo $station | jq -r .latitude)
    META=$(echo $station | jq -c .metadata)
    
    PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<-EOSQL
      INSERT INTO weather_stations (name, location, metadata)
      VALUES ('$NAME', ST_SetSRID(ST_MakePoint($LON, $LAT), 4326), '$META'::jsonb)
      ON CONFLICT DO NOTHING;
EOSQL
  done

echo "Custom stations loaded!"
```

3. **Make executable and run**:

```bash
chmod +x scripts/seed-custom.sh
docker compose exec postgres /scripts/seed-custom.sh
```

## Data Generation with Simulator

The weather simulator can generate realistic synthetic data:

### Configuration

Environment variables in `.env`:

```bash
SIMULATOR_INTERVAL=5000        # Generate data every 5 seconds
SIMULATOR_STATIONS=10          # Number of stations to simulate
SIMULATOR_DATA_VARIANCE=0.1    # Variance in generated data (0-1)
```

### Running the Simulator

```bash
# Docker Compose
docker compose up simulator

# Kubernetes
kubectl scale deployment simulator --replicas=1 -n weather
```

The simulator will:
- Generate weather data for configured stations
- Apply realistic variations based on time of day and weather patterns
- Insert data directly into the database
- Optionally broadcast via WebSocket

## Data Queries

### Recent Weather Data

```sql
-- Last 24 hours for all stations
SELECT 
  ws.name,
  wd.time,
  wd.temperature,
  wd.humidity,
  wd.pressure
FROM weather_data wd
JOIN weather_stations ws ON wd.station_id = ws.id
WHERE wd.time > NOW() - INTERVAL '24 hours'
ORDER BY wd.time DESC;
```

### Aggregated Data (Hourly Averages)

```sql
-- Use continuous aggregate for performance
SELECT 
  bucket,
  station_id,
  avg_temperature,
  avg_humidity,
  total_precipitation
FROM weather_data_hourly
WHERE bucket > NOW() - INTERVAL '7 days'
ORDER BY bucket DESC;
```

### Spatial Queries

```sql
-- Stations within 100km of a point
SELECT 
  name,
  ST_Distance(
    location,
    ST_SetSRID(ST_MakePoint(-73.935242, 40.73061), 4326)::geography
  ) / 1000 as distance_km
FROM weather_stations
WHERE ST_DWithin(
  location::geography,
  ST_SetSRID(ST_MakePoint(-73.935242, 40.73061), 4326)::geography,
  100000  -- 100km in meters
)
ORDER BY distance_km;
```

## Data Maintenance

### Retention Policies

Automatic data cleanup is configured via TimescaleDB policies:

```sql
-- Keep raw data for 90 days
SELECT add_retention_policy('weather_data', INTERVAL '90 days');

-- Keep telemetry for 30 days
SELECT add_retention_policy('telemetry_events', INTERVAL '30 days');

-- Keep aggregates for 1 year
SELECT add_retention_policy('weather_data_hourly', INTERVAL '365 days');
```

### Compression

Enable compression for old data:

```sql
-- Enable compression
ALTER TABLE weather_data SET (
  timescaledb.compress,
  timescaledb.compress_segmentby = 'station_id'
);

-- Add compression policy (compress data older than 7 days)
SELECT add_compression_policy('weather_data', INTERVAL '7 days');

-- Manually compress specific chunks
SELECT compress_chunk(i) 
FROM show_chunks('weather_data', older_than => INTERVAL '30 days') i;
```

### Vacuum and Analyze

Regular maintenance:

```bash
# Docker Compose
docker compose exec postgres psql -U weather_user -d weather_db -c "VACUUM ANALYZE weather_data;"

# Kubernetes
kubectl exec -it statefulset/postgres -n weather -- \
  psql -U weather_user -d weather_db -c "VACUUM ANALYZE weather_data;"
```

## Backup and Export

### Export Data

```bash
# Export to CSV
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "COPY (SELECT * FROM weather_data WHERE time > NOW() - INTERVAL '7 days') TO STDOUT WITH CSV HEADER" > export.csv

# Export to JSON
docker compose exec postgres psql -U weather_user -d weather_db -t -c \
  "SELECT json_agg(row_to_json(t)) FROM (SELECT * FROM weather_data WHERE time > NOW() - INTERVAL '7 days') t" > export.json
```

### Import Data

```bash
# Import from CSV
docker compose exec -T postgres psql -U weather_user -d weather_db -c \
  "COPY weather_data FROM STDIN WITH CSV HEADER" < import.csv

# Import from JSON (using jq)
cat import.json | jq -r '.[] | [.time, .station_id, .temperature, .humidity, .pressure, .wind_speed, .wind_direction, .precipitation] | @csv' | \
  docker compose exec -T postgres psql -U weather_user -d weather_db -c \
    "COPY weather_data (time, station_id, temperature, humidity, pressure, wind_speed, wind_direction, precipitation) FROM STDIN WITH CSV"
```

## Performance Tips

1. **Use continuous aggregates** for frequently queried time ranges
2. **Enable compression** on old data to save space
3. **Set appropriate chunk intervals** (default: 7 days)
4. **Use indexes** for common query patterns
5. **Implement retention policies** to automatically delete old data
6. **Cache frequently accessed data** in Redis
7. **Use JSONB indexes** for metadata queries

## Troubleshooting

### Data Not Appearing

```bash
# Check if data exists
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT COUNT(*) FROM weather_data;"

# Check recent data
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT * FROM weather_data ORDER BY time DESC LIMIT 10;"
```

### Seeding Failed

```bash
# Check db-init logs
docker compose logs db-init

# Manually run seed scripts
docker compose exec postgres /scripts/init-db.sh
docker compose exec postgres /scripts/seed-data.sh
```

### Slow Queries

```bash
# Check query performance
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "EXPLAIN ANALYZE SELECT * FROM weather_data WHERE time > NOW() - INTERVAL '24 hours';"

# Check indexes
docker compose exec postgres psql -U weather_user -d weather_db -c \
  "SELECT * FROM pg_indexes WHERE tablename = 'weather_data';"
```

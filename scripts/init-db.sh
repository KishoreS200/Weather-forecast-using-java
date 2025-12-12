#!/bin/bash
set -e

echo "Initializing database..."

# Wait for PostgreSQL to be ready
until PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q' 2>/dev/null; do
  echo "Waiting for PostgreSQL to be ready..."
  sleep 2
done

echo "PostgreSQL is ready!"

# Create TimescaleDB extension
PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<-EOSQL
  CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;
  CREATE EXTENSION IF NOT EXISTS postgis;
EOSQL

echo "Extensions created successfully!"

# Run migrations
echo "Running database migrations..."

PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<-EOSQL
  -- Create weather_stations table
  CREATE TABLE IF NOT EXISTS weather_stations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Create weather_data table (hypertable for timeseries)
  CREATE TABLE IF NOT EXISTS weather_data (
    time TIMESTAMP WITH TIME ZONE NOT NULL,
    station_id INTEGER REFERENCES weather_stations(id),
    temperature DOUBLE PRECISION,
    humidity DOUBLE PRECISION,
    pressure DOUBLE PRECISION,
    wind_speed DOUBLE PRECISION,
    wind_direction INTEGER,
    precipitation DOUBLE PRECISION,
    metadata JSONB DEFAULT '{}'
  );

  -- Convert to hypertable if not already
  SELECT create_hypertable('weather_data', 'time', if_not_exists => TRUE);

  -- Create telemetry_events table
  CREATE TABLE IF NOT EXISTS telemetry_events (
    time TIMESTAMP WITH TIME ZONE NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    source VARCHAR(255) NOT NULL,
    data JSONB NOT NULL,
    metadata JSONB DEFAULT '{}'
  );

  -- Convert to hypertable if not already
  SELECT create_hypertable('telemetry_events', 'time', if_not_exists => TRUE);

  -- Create indexes for better query performance
  CREATE INDEX IF NOT EXISTS idx_weather_data_station_time ON weather_data (station_id, time DESC);
  CREATE INDEX IF NOT EXISTS idx_telemetry_events_type_time ON telemetry_events (event_type, time DESC);
  CREATE INDEX IF NOT EXISTS idx_weather_stations_location ON weather_stations USING GIST (location);

  -- Create continuous aggregate for hourly averages
  CREATE MATERIALIZED VIEW IF NOT EXISTS weather_data_hourly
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
  GROUP BY bucket, station_id
  WITH NO DATA;

  -- Add refresh policy for continuous aggregate
  SELECT add_continuous_aggregate_policy('weather_data_hourly',
    start_offset => INTERVAL '3 hours',
    end_offset => INTERVAL '1 hour',
    schedule_interval => INTERVAL '1 hour',
    if_not_exists => TRUE);

  -- Set retention policy (keep raw data for 90 days)
  SELECT add_retention_policy('weather_data', INTERVAL '90 days', if_not_exists => TRUE);
  SELECT add_retention_policy('telemetry_events', INTERVAL '30 days', if_not_exists => TRUE);
EOSQL

echo "Database migrations completed successfully!"

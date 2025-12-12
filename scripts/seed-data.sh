#!/bin/bash
set -e

echo "Seeding database with sample data..."

# Wait for PostgreSQL to be ready
until PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q' 2>/dev/null; do
  echo "Waiting for PostgreSQL to be ready..."
  sleep 2
done

echo "Loading sample data..."

# Load GeoJSON data into weather_stations
PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<-EOSQL
  -- Insert weather stations from GeoJSON
  INSERT INTO weather_stations (name, location, metadata)
  VALUES 
    ('Weather Station 1', ST_SetSRID(ST_MakePoint(-73.935242, 40.73061), 4326), '{"temperature": 22.5, "humidity": 65, "pressure": 1013.2}'::jsonb),
    ('Weather Station 2', ST_SetSRID(ST_MakePoint(-0.127758, 51.507351), 4326), '{"temperature": 18.7, "humidity": 72, "pressure": 1011.8}'::jsonb)
  ON CONFLICT DO NOTHING;

  -- Insert sample weather data for the last 7 days
  INSERT INTO weather_data (time, station_id, temperature, humidity, pressure, wind_speed, wind_direction, precipitation)
  SELECT 
    NOW() - (random() * INTERVAL '7 days'),
    (random() * 1 + 1)::INTEGER,
    (random() * 40 - 10)::DOUBLE PRECISION,
    (random() * 100)::DOUBLE PRECISION,
    (950 + random() * 100)::DOUBLE PRECISION,
    (random() * 30)::DOUBLE PRECISION,
    (random() * 360)::INTEGER,
    (random() * 10)::DOUBLE PRECISION
  FROM generate_series(1, 1000);

  -- Insert sample telemetry events
  INSERT INTO telemetry_events (time, event_type, source, data)
  VALUES 
    (NOW() - INTERVAL '5 minutes', 'weather', 'weather-station-1', '{"temperature": 22.5, "humidity": 65, "pressure": 1013.2, "windSpeed": 12.3, "windDirection": 180, "precipitation": 0, "location": {"latitude": 40.73061, "longitude": -73.935242}}'::jsonb),
    (NOW() - INTERVAL '10 minutes', 'system', 'backend-server', '{"cpuUsage": 45.2, "memoryUsage": 78.1, "responseTime": 125, "errorCount": 0}'::jsonb)
  ON CONFLICT DO NOTHING;
EOSQL

echo "Sample data loaded successfully!"

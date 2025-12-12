#!/bin/bash
# wait-for-it.sh - Wait for a service to be available before proceeding

set -e

host="$1"
shift
port="$1"
shift
cmd="$@"

until nc -z "$host" "$port"; do
  echo "Waiting for $host:$port..."
  sleep 2
done

echo "$host:$port is available!"
exec $cmd

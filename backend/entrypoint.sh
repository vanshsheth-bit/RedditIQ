#!/usr/bin/env sh
set -e

# Wait for Postgres to be ready
if [ -n "$DATABASE_HOST" ]; then
  echo "Waiting for Postgres at $DATABASE_HOST:$DATABASE_PORT..."
  until python - <<PY
import sys, time
import psycopg2
import os
host=os.environ.get('DATABASE_HOST','localhost')
port=int(os.environ.get('DATABASE_PORT','5432'))
user=os.environ.get('DATABASE_USER')
password=os.environ.get('DATABASE_PASSWORD')
db=os.environ.get('DATABASE_NAME')
try:
    psycopg2.connect(host=host, port=port, user=user, password=password, dbname=db)
except Exception as e:
    sys.exit(1)
PY
  do
    echo "Postgres is unavailable - sleeping"
    sleep 1
  done
  echo "Postgres is up."
fi

# Run migrations and start Gunicorn
python manage.py migrate --noinput
exec gunicorn redditiq_api.wsgi:application --bind 0.0.0.0:8000 --workers 3 --timeout 120

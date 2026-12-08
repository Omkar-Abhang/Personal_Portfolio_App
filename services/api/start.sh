#!/bin/sh
set -e
# Apply pending migrations, then serve. Single-VPS deploy, so running migrations
# on boot is fine; move to a one-off job if the API is ever scaled horizontally.
alembic upgrade head
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 \
  --workers "${WEB_CONCURRENCY:-2}" --proxy-headers --forwarded-allow-ips='*'

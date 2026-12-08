#!/bin/sh
# Dump Postgres to ./backups/portfolio-YYYYmmdd-HHMMSS.sql.gz and keep the newest 14.
# Run from the repo root on the server, e.g. via cron:  0 3 * * * cd /opt/portfolio && infra/scripts/backup-db.sh
set -eu
mkdir -p backups
out="backups/portfolio-$(date +%Y%m%d-%H%M%S).sql.gz"
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "$out"
echo "wrote $out"
ls -1t backups/portfolio-*.sql.gz | tail -n +15 | xargs -r rm --

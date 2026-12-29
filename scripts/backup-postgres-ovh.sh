#!/usr/bin/env bash
# Sauvegarde quotidienne PostgreSQL pour VPS OVH (à lancer via cron à 03h00 GMT)
# Exemple crontab : 0 3 * * * /opt/gyme-saas/scripts/backup-postgres-ovh.sh >> /var/log/gyme-backup.log 2>&1
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/gyme-saas}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
POSTGRES_USER="${POSTGRES_USER:-gyme_user}"
POSTGRES_DB="${POSTGRES_DB:-gyme_db}"
TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
OUT_FILE="${BACKUP_DIR}/gyme_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"
docker compose -f docker-compose.ovh.yml exec -T postgres \
  pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" --no-owner --no-acl | gzip > "${OUT_FILE}"

# Nettoyage des sauvegardes de plus de RETENTION_DAYS jours
find "${BACKUP_DIR}" -name "gyme_*.sql.gz" -type f -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -u +%FT%TZ)] Backup OK: ${OUT_FILE}"

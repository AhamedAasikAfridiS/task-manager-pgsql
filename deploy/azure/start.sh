#!/bin/sh
set -e

cd /app/backend
alembic upgrade head
python -m app.db.seed

exec supervisord -c /etc/supervisor/conf.d/monolith.conf

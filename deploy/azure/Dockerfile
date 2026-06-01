FROM node:22-bookworm AS frontend-build

WORKDIR /frontend

ARG VITE_API_BASE_URL=/api/v1
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY frontend/package*.json ./
RUN npm install

COPY frontend .
RUN npm run build

FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential libpq-dev nginx supervisor \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend .
COPY --from=frontend-build /frontend/dist /usr/share/nginx/html
COPY deploy/azure/nginx.conf /etc/nginx/sites-enabled/default
COPY deploy/azure/supervisord.conf /etc/supervisor/conf.d/monolith.conf
COPY deploy/azure/start.sh /start.sh

RUN chmod +x /start.sh

EXPOSE 80

CMD ["/start.sh"]

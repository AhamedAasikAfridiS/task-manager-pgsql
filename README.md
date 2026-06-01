# Vehicle Management Monolithic App

Production-structured demo app for learning full-stack development, PostgreSQL, Docker, DevOps, and Azure deployment concepts. The app is intentionally monolithic: one repository, one product boundary, one API, one frontend, and one PostgreSQL database.

The sample domain is a vehicle management system with authentication, protected routes, CRUD operations, validation, migrations, logging, seed data, and health checks.

## Architecture

```text
Browser
  |
  v
Nginx reverse proxy :80
  |-- /              -> React static frontend
  |-- /api/v1/*      -> FastAPI backend :8000
  |-- /docs, /health -> FastAPI backend :8000
                          |
                          v
                     PostgreSQL :5432
```

This is a monolith for learning purposes, even though Docker Compose runs separate containers for local convenience. The frontend and backend are versioned together and deployed as a single application boundary.

## Tech Stack

| Area | Technology |
| --- | --- |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL |
| Migrations | Alembic |
| Authentication | JWT bearer tokens, password hashing |
| Frontend | React, Vite, Axios, React Router |
| UI | Responsive CSS, lucide-react icons |
| Runtime | Docker, Docker Compose, Nginx |
| Docs | Swagger/OpenAPI at `/docs` |

## Folder Structure

```text
.
|-- backend/
|   |-- app/
|   |   |-- api/
|   |   |-- core/
|   |   |-- db/
|   |   |-- middleware/
|   |   |-- models/
|   |   |-- schemas/
|   |   |-- services/
|   |   `-- main.py
|   |-- alembic/
|   |-- requirements.txt
|   |-- Dockerfile
|   |-- .env
|   `-- .env.example
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- hooks/
|   |   |-- pages/
|   |   `-- App.jsx
|   |-- package.json
|   |-- Dockerfile
|   |-- .env
|   `-- .env.example
|-- nginx/
|-- deploy/azure/
|-- docs/
|-- docker-compose.yml
|-- README.md
`-- AZURE_DEPLOYMENT.md
```

## Features

- Register and login with JWT authentication
- Protected frontend routes
- Vehicle CRUD with owner scoping
- Backend validation with Pydantic schemas
- PostgreSQL relational schema with foreign keys
- Alembic database migrations
- Idempotent sample seed data
- Centralized settings from `.env`
- CORS configuration
- Request logging and error handling
- Root health endpoint at `/health`
- Versioned API under `/api/v1`
- Nginx reverse proxy on port 80

## Quick Start With Docker

The repository includes demo `.env` files so the app can run immediately.

```bash
docker compose up --build
```

Open:

- Frontend: `http://localhost`
- Swagger UI: `http://localhost/docs`
- API health: `http://localhost/health`
- PostgreSQL: `localhost:5432`

Seeded demo account:

```text
Email: demo@example.com
Password: DemoPass123!
```

To stop and remove containers:

```bash
docker compose down
```

To remove the database volume and start with a fresh database:

```bash
docker compose down -v
```

## Running Without Docker

Start PostgreSQL locally and create a database/user matching `backend/.env`, or edit `backend/.env` to match your local database.

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to `http://localhost:8000`.

## Environment Variables

Root `.env` is used by Docker Compose. Backend and frontend also include local `.env` files.

| Variable | Used By | Purpose |
| --- | --- | --- |
| `DB_HOST` | Backend, Compose | PostgreSQL host |
| `DB_PORT` | Backend, Compose | PostgreSQL port |
| `DB_NAME` | Backend, Compose | Database name |
| `DB_USER` | Backend, Compose | Database username |
| `DB_PASSWORD` | Backend, Compose | Database password |
| `DATABASE_URL` | Backend | Full SQLAlchemy connection string |
| `JWT_SECRET` | Backend | JWT signing secret |
| `JWT_ALGORITHM` | Backend | Token signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Backend | Access token lifetime |
| `FRONTEND_URL` | Backend | Frontend origin |
| `BACKEND_CORS_ORIGINS` | Backend | Comma-separated allowed origins |
| `VITE_API_BASE_URL` | Frontend | Browser API base URL |

## API Usage

Swagger UI is available at `http://localhost/docs`. More examples are in `docs/api-requests.http`.

Login:

```bash
curl -X POST http://localhost/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"demo@example.com\",\"password\":\"DemoPass123!\"}"
```

List vehicles:

```bash
curl http://localhost/api/v1/vehicles \
  -H "Authorization: Bearer <access_token>"
```

Create vehicle:

```bash
curl -X POST http://localhost/api/v1/vehicles \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d "{\"make\":\"Honda\",\"model\":\"Civic\",\"year\":2022,\"registration_number\":\"LAB-100\",\"status\":\"available\"}"
```

## Database

The initial Alembic migration creates:

- `users`
- `vehicles`

`vehicles.owner_id` is a foreign key to `users.id` with cascade delete. Vehicle registration numbers are unique.

Seed data is created by:

```bash
python -m app.db.seed
```

The Docker backend runs migrations and seed data automatically at startup.

## Screenshots

Place screenshots in `docs/screenshots/`.

Suggested placeholders:

- `docs/screenshots/login.png`
- `docs/screenshots/dashboard.png`
- `docs/screenshots/vehicles.png`
- `docs/screenshots/swagger.png`

## Common Troubleshooting

`port is already allocated`: change the host port in `docker-compose.yml` or stop the process already using port `80`, `8000`, or `5432`.

`database is not reachable`: confirm the `db` container is healthy with `docker compose ps`.

`401 Unauthorized`: sign in again and verify the frontend has a token in browser storage.

`CORS error`: add your frontend origin to `BACKEND_CORS_ORIGINS`.

`relation does not exist`: run `alembic upgrade head` from the `backend` folder.

## Future Improvements

- Add automated backend unit tests with pytest
- Add frontend component tests
- Add refresh tokens and token rotation
- Add role-based access control
- Add audit logs for vehicle changes
- Add Terraform or Bicep for Azure provisioning
- Add Azure Container Registry publishing workflow

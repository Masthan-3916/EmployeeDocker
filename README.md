# Employee Management System

An employee directory with a React frontend, FastAPI backend, and MySQL database. Add, edit, remove, search, filter, and export employees.

## Run with Docker Compose

Install Docker and the Docker Compose plugin, then run:

```sh
docker compose up -d --build
docker compose ps
```

Open http://localhost:8080. The API documentation is available at http://localhost:8000/docs on the Docker host. Stop the services with `docker compose down`.

Both application services use the locally built `masthan3316/employee-management-system:latest` image; MySQL runs in its own container. Rebuild the image after changing the API or its dependencies. A published image must also include the metrics changes to work with the monitoring setup.

MySQL data is stored in the `mysql_data` Docker volume and persists when containers are recreated. Do not use `docker compose down -v` unless you intend to delete the database. The database starts empty; records from the previous browser-only version remain in that browser's local storage and are not automatically imported.

The default database passwords in Compose are for local development only. Set `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD` in your environment before the first startup to use different passwords. MySQL initializes credentials only when the data volume is first created; changing these environment variables later does not change existing database credentials.

This application does not include authentication or authorization. Do not expose it publicly or use it to store sensitive employee information without adding appropriate security.

## Monitoring with Grafana

Docker Compose also starts Prometheus and Grafana. Prometheus scrapes the API every 15 seconds and stores metrics for 15 days. Grafana provides a preconfigured **Employee Management / Employee API** dashboard showing API availability, request rate, server errors, and latency. Request metrics include the API health check. Rate and latency panels need at least two scrapes and some requests before they show data.

```sh
# Build and start the application and monitoring services
docker compose up -d --build

# Check service status and monitoring logs
docker compose ps
docker compose logs -f prometheus grafana

# Verify the API metrics endpoint and generate a request
curl http://localhost:8000/metrics
curl http://localhost:8000/api/employees

# Stop services without deleting the database or monitoring data
docker compose down
```

Open http://localhost:3000 and sign in as `admin` with password `admin` by default. Change the password when prompted, or set `GRAFANA_ADMIN_PASSWORD` before the first startup. The configured admin password applies only when Grafana's data volume is initialized. Grafana and Prometheus (http://localhost:9090) listen only on the Docker host. The `grafana_data` and `prometheus_data` volumes persist across restarts; `docker compose down -v` deletes these volumes **and the database**. The default Grafana credentials are for local development only.

## Frontend development

Requires Node.js 20.19+ or 22.12+. Start the API and database with `docker compose up -d api`, then run:

```sh
npm install
npm run dev
```

Open the address printed by Vite. Its development server proxies API requests to localhost port 8000. Run `npm run build` to create the production files in `dist`.

## API

The API provides `GET /api/employees`, `POST /api/employees`, `PUT /api/employees/{id}`, and `DELETE /api/employees/{id}`. The interactive documentation describes the request and response formats.
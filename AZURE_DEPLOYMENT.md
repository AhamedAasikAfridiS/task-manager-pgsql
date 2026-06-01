# Azure Deployment README

This guide describes a demo/lab Azure deployment for the monolithic vehicle management app. It uses HTTP only because that was requested for learning purposes. For production, use HTTPS end to end, managed certificates, stricter WAF rules, and stronger secrets handling.

## Target Architecture

```text
Internet client
  |
  v
Azure Front Door, HTTP route
  |
  v
Application Gateway, public frontend, HTTP listener on port 80
  |
  v
Private Endpoint for App Service
  |
  v
Single Azure App Service
  |-- Nginx serves React static files
  |-- Nginx proxies /api/v1 to FastAPI on localhost:8000
  |
  v
Azure PostgreSQL Flexible Server through private networking
```

The repo includes `deploy/azure/Dockerfile` for the single-container App Service model. That image builds the React frontend, installs the FastAPI backend, runs Alembic migrations, seeds demo data, and starts Nginx plus Uvicorn in the same container.

## Traffic Flow

1. A browser sends HTTP traffic to Azure Front Door.
2. Front Door forwards the request to the Application Gateway origin.
3. Application Gateway receives traffic on an HTTP listener on port `80`.
4. Application Gateway resolves the App Service hostname through private DNS and sends traffic to the App Service private endpoint.
5. Nginx in the App Service container serves React routes and proxies `/api/v1`, `/docs`, and `/health` to FastAPI.
6. FastAPI connects to PostgreSQL through private networking.

## DNS Resolution Flow

```text
Application Gateway
  |
  | resolves app-name.azurewebsites.net
  v
privatelink.azurewebsites.net private DNS zone
  |
  v
App Service private endpoint IP

App Service outbound integration
  |
  | resolves postgres-name.postgres.database.azure.com
  v
privatelink.postgres.database.azure.com private DNS zone
  |
  v
PostgreSQL private endpoint IP
```

## Azure Resources

Use a simple naming convention such as `veh-demo-<env>-<region>`.

| Resource | Purpose |
| --- | --- |
| Resource group: app | App Service, App Service Plan, Application Insights |
| Resource group: network | VNet, subnets, NSGs, Private DNS Zones, Private Endpoints |
| Resource group: data | PostgreSQL Flexible Server |
| Resource group: edge | Front Door, Application Gateway, Public IP |
| Virtual Network | Private network for gateway, private endpoints, and outbound integration |
| Subnet: `snet-appgw` | Dedicated Application Gateway subnet |
| Subnet: `snet-private-endpoints` | Private endpoints for App Service and PostgreSQL |
| Subnet: `snet-appsvc-integration` | App Service regional VNet integration for outbound DB access |
| NSGs | Restrict ingress and egress by subnet |
| Azure Front Door | Global HTTP entry point and failover concept |
| Application Gateway | Regional layer 7 gateway and HTTP routing |
| App Service Plan | Hosts the single Linux container |
| App Service | Runs the monolithic container |
| Azure PostgreSQL Flexible Server | Managed PostgreSQL database |
| Private DNS Zone: `privatelink.azurewebsites.net` | Resolves App Service private endpoint |
| Private DNS Zone: `privatelink.postgres.database.azure.com` | Resolves PostgreSQL private endpoint |
| Private Endpoints | Private IP access to App Service and PostgreSQL |
| Azure Container Registry | Stores the App Service container image |
| Key Vault | Stores deployment secrets for CI/CD and runtime references |

## Networking Design

Example address plan:

| Subnet | CIDR | Notes |
| --- | --- | --- |
| `snet-appgw` | `10.20.1.0/24` | Required dedicated subnet for Application Gateway |
| `snet-appsvc-integration` | `10.20.2.0/27` | App Service outbound VNet integration |
| `snet-private-endpoints` | `10.20.3.0/24` | Private endpoints for App Service and PostgreSQL |

Recommended NSG posture for the lab:

- `snet-appgw`: allow inbound TCP `80` from `AzureFrontDoor.Backend` service tag, deny other inbound internet traffic.
- `snet-appgw`: allow outbound TCP `80` to the App Service private endpoint.
- `snet-private-endpoints`: allow inbound from `snet-appgw` for App Service and from App Service integration subnet for PostgreSQL.
- `snet-appsvc-integration`: allow outbound TCP `5432` to PostgreSQL private endpoint.

App Service access restrictions:

- Disable public network access when the private endpoint is validated.
- Allow Application Gateway traffic through the App Service private endpoint.
- Lock down SCM/Kudu separately for CI/CD access.

## Deployment Steps

### 1. Create Resource Groups

```bash
az group create --name rg-veh-demo-network --location eastus
az group create --name rg-veh-demo-edge --location eastus
az group create --name rg-veh-demo-app --location eastus
az group create --name rg-veh-demo-data --location eastus
```

### 2. Create VNet and Subnets

Create one VNet with dedicated subnets for Application Gateway, App Service outbound integration, and private endpoints.

```bash
az network vnet create \
  --resource-group rg-veh-demo-network \
  --name vnet-veh-demo \
  --address-prefix 10.20.0.0/16 \
  --subnet-name snet-appgw \
  --subnet-prefix 10.20.1.0/24

az network vnet subnet create \
  --resource-group rg-veh-demo-network \
  --vnet-name vnet-veh-demo \
  --name snet-appsvc-integration \
  --address-prefixes 10.20.2.0/27

az network vnet subnet create \
  --resource-group rg-veh-demo-network \
  --vnet-name vnet-veh-demo \
  --name snet-private-endpoints \
  --address-prefixes 10.20.3.0/24
```

### 3. Deploy PostgreSQL Flexible Server

Create Azure PostgreSQL Flexible Server and use private connectivity for application access. For a Private Link based lab, create the server, add a private endpoint, and avoid broad public firewall rules.

Set the app database values:

```text
DB_NAME=vehicle_app
DB_USER=<postgres-admin-user>
DB_PASSWORD=<postgres-admin-password>
DB_HOST=<postgres-private-dns-name>
DB_PORT=5432
```

### 4. Configure Private Endpoints

Create private endpoints in `snet-private-endpoints` for:

- App Service: private inbound access from Application Gateway.
- PostgreSQL Flexible Server: private database access from App Service.

Approve private endpoint connections when required.

### 5. Configure Private DNS Zones

Create and link zones to the VNet:

```text
privatelink.azurewebsites.net
privatelink.postgres.database.azure.com
```

Confirm A records are created for the App Service and PostgreSQL private endpoints.

### 6. Build and Push the Monolith Container

Create Azure Container Registry, then build and push:

```bash
az acr create \
  --resource-group rg-veh-demo-app \
  --name acrvehdemo \
  --sku Basic

az acr build \
  --registry acrvehdemo \
  --image vehicle-monolith:1.0.0 \
  --file deploy/azure/Dockerfile .
```

### 7. Deploy App Service

Create a Linux App Service Plan and Web App for Containers. Configure:

```text
WEBSITES_PORT=80
DB_HOST=<postgres-private-dns-name>
DB_PORT=5432
DB_NAME=vehicle_app
DB_USER=<postgres-user>
DB_PASSWORD=<postgres-password>
DATABASE_URL=postgresql+psycopg2://<user>:<password>@<postgres-private-dns-name>:5432/vehicle_app
JWT_SECRET=<strong-secret>
FRONTEND_URL=http://<front-door-host>
BACKEND_CORS_ORIGINS=http://<front-door-host>,http://<app-gateway-host>
```

Enable VNet integration on `snet-appsvc-integration` so App Service can reach PostgreSQL privately.

### 8. Configure Application Gateway

Create Application Gateway with:

- Public frontend IP
- HTTP listener on port `80`
- Backend pool pointing to the App Service default hostname or private endpoint IP
- Backend HTTP setting using port `80`
- Host header override set to the App Service hostname when using App Service FQDN
- Health probe path `/health`

Ensure Application Gateway DNS resolves the App Service hostname to the private endpoint address.

### 9. Configure Front Door

Create Front Door with:

- Endpoint enabled for HTTP traffic
- Origin group pointing to Application Gateway public IP or DNS name
- Route that forwards HTTP to the Application Gateway origin
- Health probe path `/health`

For this lab, do not enable HTTP-to-HTTPS redirects.

### 10. Validate Connectivity

Validate from the outside:

```bash
curl http://<front-door-host>/health
curl http://<front-door-host>/api/v1/health
```

Validate the app:

- Open `http://<front-door-host>`.
- Sign in as the seeded demo user if seed data is enabled.
- Create a vehicle.
- Confirm records are stored in PostgreSQL.

## DevOps Guidance

Use GitHub Actions to build the Azure monolith image and deploy it to App Service.

Typical pipeline:

1. Run backend compile/tests.
2. Run frontend build/tests.
3. Build `deploy/azure/Dockerfile`.
4. Push image to Azure Container Registry.
5. Update App Service container image tag.
6. Run smoke checks against `/health`.

Recommended secrets:

- `AZURE_CREDENTIALS`
- `ACR_LOGIN_SERVER`
- `ACR_USERNAME`
- `ACR_PASSWORD`
- `APP_SERVICE_NAME`
- `RESOURCE_GROUP`

Runtime configuration belongs in App Service application settings or Key Vault references. Do not bake database passwords or JWT secrets into the image.

Rollback strategy:

- Tag every image with a version and commit SHA.
- Keep the previous working tag available in ACR.
- Roll back by switching App Service to the previous image tag.
- Keep database migrations backward-compatible for at least one release where possible.

## Disaster Recovery

Cost-optimized lab baseline:

- Single region.
- PostgreSQL automated backups enabled.
- Container images retained in ACR.
- Infrastructure documented or automated with Bicep/Terraform.

Better DR pattern:

- Second region with another App Service, Application Gateway, and PostgreSQL restore target or replica.
- Front Door origin group with primary and secondary origins.
- PostgreSQL geo-redundant backup where available for the selected tier and region.
- Regular restore drills into a non-production environment.

Recovery considerations:

- RPO depends on PostgreSQL backup and replication configuration.
- RTO depends on image availability, infrastructure automation, DNS/private endpoint readiness, and database restore time.
- Keep environment variables and Key Vault secrets reproducible.

## Cost Optimization

- Use Basic or low-tier SKUs for lab work where supported.
- Stop or delete unused App Gateway, Front Door, and database resources after practice.
- Use one region unless testing DR.
- Keep PostgreSQL storage and backup retention modest for labs.
- Use one App Service instance for the monolith.

## Important Constraints

- Demo/lab only.
- HTTP only for this exercise.
- Monolithic application boundary.
- Private endpoints and private DNS for internal service access.
- Keep public database access closed or tightly restricted.
- Prefer managed identities and Key Vault references for real environments.

## Reference Links

- Azure Front Door routing methods: https://learn.microsoft.com/en-us/azure/frontdoor/routing-methods
- Application Gateway overview: https://learn.microsoft.com/en-us/azure/application-gateway/overview
- Application Gateway listener configuration: https://learn.microsoft.com/en-us/azure/application-gateway/configuration-listeners
- App Service with Application Gateway and private endpoints: https://learn.microsoft.com/en-us/azure/app-service/networking/app-gateway-with-service-endpoints
- App Service access restrictions: https://learn.microsoft.com/en-us/azure/app-service/app-service-ip-restrictions
- PostgreSQL Flexible Server private networking: https://learn.microsoft.com/en-us/azure/postgresql/network/concepts-networking-private
- PostgreSQL Flexible Server Private Link: https://learn.microsoft.com/azure/postgresql/flexible-server/concepts-networking-private-link

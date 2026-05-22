# Docker Quick Start Guide - CalcVault Calculator

A concise guide to quickly run your full-stack calculator application with Docker.

---

## Prerequisites

- **Docker Desktop** installed and running
- Verify Docker is working: `docker --version` and `docker compose version`

---

## Quick Start (3 Steps)

### 1. Navigate to Project Root
```bash
cd d:\Project\Calculator
```

### 2. Build and Start Containers
```bash
docker compose up --build
```

> **First build time:** 3-10 minutes (depending on internet speed)  
> **Subsequent builds:** Much faster due to Docker caching

### 3. Access Your Application
| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:5001 |
| **API Test** | http://localhost:5001/api/calculations |

---

## Essential Docker Commands

### Running Containers

**Start in foreground (see logs):**
```bash
docker compose up --build
```

**Start in background (detached mode):**
```bash
docker compose up --build -d
```

### Managing Containers

**Check running containers:**
```bash
docker compose ps
```

**Stop all containers:**
```bash
docker compose down
```

**Stop and remove all data (including database):**
```bash
docker compose down -v
```

### Viewing Logs

**All container logs:**
```bash
docker compose logs
```

**Specific service logs:**
```bash
docker compose logs server
docker compose logs client
docker compose logs postgres
```

**Follow logs in real-time:**
```bash
docker compose logs -f server
```

### Advanced Commands

**Rebuild specific service:**
```bash
docker compose up --build server
```

**Enter running container:**
```bash
# Server container
docker exec -it calcvault-server sh

# Database container (PostgreSQL shell)
docker exec -it calcvault-postgres psql -U postgres -d calcvault
```

---

## Container Architecture

Your application runs in **3 containers**:

| Container | Technology | Port | Purpose |
|-----------|------------|------|---------|
| `calcvault-postgres` | PostgreSQL 16 | 5432 | Database |
| `calcvault-server` | Node.js + Express | 5001 | Backend API |
| `calcvault-client` | Node.js + Next.js | 3000 | Frontend UI |

### How They Connect

```
Client (Port 3000)
    ↓ (API calls to)
Server (Port 5001)
    ↓ (connects to)
PostgreSQL (Port 5432)
```

---

## Troubleshooting

### Port Already in Use
**Error:** "Port 5432 already in use"

**Solution:** Your local PostgreSQL might be running. Either:
1. Stop your local PostgreSQL service, OR
2. Change the port in `docker-compose.yml`:
   ```yaml
   ports:
     - "5433:5432"  # Use port 5433 on host
   ```

### Database Connection Failed
**Error:** Server can't connect to database

**Solution:** Verify `DATABASE_URL` in `docker-compose.yml` uses the service name `postgres`, not `localhost`:
```yaml
DATABASE_URL: postgresql://postgres:root@postgres:5432/calcvault?schema=public
                                         ^^^^^^^^
                                         Must be "postgres"
```

### API URL Not Working
**Issue:** Frontend can't connect to backend

**Solution:** The `NEXT_PUBLIC_API_URL` is set at build time. If you change it, rebuild:
```bash
docker compose up --build client
```

### Docker Command Not Found
**Error:** "docker: command not found"

**Solution:** 
1. Make sure Docker Desktop is installed
2. Ensure Docker Desktop is **running** (check system tray for whale icon)
3. Restart your terminal after installing Docker

### Containers Won't Start
**Solution:** Check logs to identify the issue:
```bash
docker compose logs
```

---

## Development Workflow

### Making Changes to Code

1. **Edit your code** in the project files
2. **Rebuild and restart:**
   ```bash
   docker compose up --build
   ```

### Resetting Everything

To start completely fresh (deletes all data):
```bash
docker compose down -v
docker compose up --build
```

---

## File Structure

After Docker setup, your project includes these Docker-specific files:

```
Calculator/
├── docker-compose.yml          # Main Docker configuration
├── DOCKER_NOTE.md              # Detailed Docker guide
├── DOCKER_QUICKSTART.md        # This quick reference
├── client/
│   ├── Dockerfile              # Frontend container config
│   └── .dockerignore           # Files to exclude from frontend build
└── server/
    ├── Dockerfile              # Backend container config
    └── .dockerignore           # Files to exclude from backend build
```

---

## Key Environment Variables

Set in `docker-compose.yml`:

| Variable | Service | Purpose |
|----------|---------|---------|
| `POSTGRES_USER` | postgres | Database username |
| `POSTGRES_PASSWORD` | postgres | Database password |
| `POSTGRES_DB` | postgres | Database name |
| `DATABASE_URL` | server | Connection string to database |
| `JWT_SECRET` | server | Secret key for JWT tokens |
| `NEXT_PUBLIC_API_URL` | client | Backend API URL for frontend |

---

## Next Steps

1. **Start the application:** `docker compose up --build`
2. **Open browser:** http://localhost:3000
3. **Test the API:** http://localhost:5001/api/calculations
4. **View logs:** `docker compose logs -f`

For detailed step-by-step instructions, installation guides, and advanced topics, see `DOCKER_NOTE.md`.

---

**That's it! Your Dockerized calculator app is ready to go! 🐳**
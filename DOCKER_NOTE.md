# Docker Setup Guide for CalcVault Calculator Project

A complete step-by-step guide to Dockerize and run this full-stack calculator application.

---

## Table of Contents

1. [Step 1 — Install Docker Desktop](#step-1--install-docker-desktop)
2. [Step 2 — Verify Docker Installation](#step-2--verify-docker-installation)
3. [Step 3 — Clone the Project (if not already done)](#step-3--clone-the-project-if-not-already-done)
4. [Step 4 — Understand the Project Structure](#step-4--understand-the-project-structure)
5. [Step 5 — Create the Server Dockerfile](#step-5--create-the-server-dockerfile)
6. [Step 6 — Create the Client Dockerfile](#step-6--create-the-client-dockerfile)
7. [Step 7 — Create .dockerignore Files](#step-7--create-dockerignore-files)
8. [Step 8 — Update the Frontend API URL](#step-8--update-the-frontend-api-url)
9. [Step 9 — Create docker-compose.yml](#step-9--create-docker-composeyml)
10. [Step 10 — Build and Run the Containers](#step-10--build-and-run-the-containers)
11. [Step 11 — Verify Everything is Working](#step-11--verify-everything-is-working)
12. [Step 12 — Useful Docker Commands](#step-12--useful-docker-commands)
13. [Troubleshooting](#troubleshooting)

---

## Step 1 — Install Docker Desktop

Docker Desktop is the only software you need to install on your machine. It includes Docker Engine and Docker Compose.

### Windows

1. Go to [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
2. Choose the correct installer for your processor:

   | Processor Type     | Which to Download                        | How to Check                                                                 |
   | ------------------ | ---------------------------------------- | ---------------------------------------------------------------------------- |
   | **AMD64 (x86_64)** | **Docker Desktop for Windows - AMD64**   | Most Intel & AMD PCs. Open Settings → System → About → "System type: x64"   |
   | **ARM64**           | **Docker Desktop for Windows - ARM64**   | ARM-based Windows PCs (e.g., Surface Pro X, Snapdragon laptops). "System type: ARM" |

   > **How to check your processor type:**
   > - Press `Win + I` → **System** → **About**
   > - Look at **"System type"**:
   >   - `64-bit operating system, x64-based processor` → Download **AMD64**
   >   - `64-bit operating system, ARM-based processor` → Download **ARM64**

3. Run the installer (`Docker Desktop Installer.exe`)
4. Follow the installation wizard — accept default settings
5. When prompted, enable **WSL 2** (Windows Subsystem for Linux) — this is recommended
6. Restart your computer if asked
7. After restart, open **Docker Desktop** from the Start Menu
8. Wait until you see **"Docker Desktop is running"** in the system tray (whale icon)

### macOS

1. Go to [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
2. Click **"Download for Mac"** (choose Apple Chip or Intel based on your Mac)
3. Open the `.dmg` file and drag Docker to the Applications folder
4. Open Docker Desktop from Applications
5. Wait until the whale icon in the menu bar shows **"Docker Desktop is running"**

### Linux (Ubuntu/Debian)

```bash
# Update packages
sudo apt-get update

# Install Docker
sudo apt-get install -y docker.io

# Install Docker Compose plugin
sudo apt-get install -y docker-compose-plugin

# Add your user to docker group (so you don't need sudo)
sudo usermod -aG docker $USER

# Log out and log back in for group changes to take effect
```

### What You Do NOT Need to Install

When using Docker, the following run inside containers — you do NOT need them on your host machine:

| Software      | Handled By                                        |
| ------------- | ------------------------------------------------- |
| Node.js / npm | Docker image `node:20-alpine`                     |
| PostgreSQL    | Docker image `postgres:16-alpine`                 |
| Prisma CLI    | Installed via `npm install` inside the container  |

---

## Step 2 — Verify Docker Installation

Open a terminal (Command Prompt, PowerShell, or Terminal) and run:

```bash
docker --version
```

Expected output:

```
Docker version 27.x.x, build xxxxxxx
```

Then verify Docker Compose:

```bash
docker compose version
```

Expected output:

```
Docker Compose version v2.x.x
```

> ⚠️ If these commands fail, make sure Docker Desktop is running (check the system tray icon).

---

## Step 3 — Clone the Project (if not already done)

If you haven't cloned the project yet, install Git and clone it:

**Install Git:** [https://git-scm.com/downloads](https://git-scm.com/downloads)

```bash
git clone https://github.com/bidyut0293/calculator.git
cd calculator
```

If you already have the project, navigate to the project root:

```bash
cd d:\Project\Calculator
```

---

## Step 4 — Understand the Project Structure

This is a full-stack application with 3 parts:

```
Calculator/
├── client/          ← Next.js Frontend (port 3000)
│   ├── app/
│   ├── components/
│   ├── services/
│   ├── store/
│   ├── types/
│   └── package.json
│
├── server/          ← Express + Prisma Backend (port 5001)
│   ├── src/
│   ├── prisma/
│   └── package.json
│
└── package.json     ← Root package.json
```

We will create **3 Docker containers**:

| Container  | Purpose                        | Port |
| ---------- | ------------------------------ | ---- |
| `postgres` | PostgreSQL database            | 5432 |
| `server`   | Node.js/Express backend API    | 5001 |
| `client`   | Next.js frontend               | 3000 |

---

## Step 5 — Create the Server Dockerfile

Create a new file at `server/Dockerfile` with the following content:

### File: `server/Dockerfile`

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy Prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source code
COPY src ./src

# Expose the backend port
EXPOSE 5001

# Run migrations and start the server
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
```

### What each line does:

| Line                          | Purpose                                                    |
| ----------------------------- | ---------------------------------------------------------- |
| `FROM node:20-alpine`         | Uses Node.js 20 as the base image (lightweight Alpine)     |
| `WORKDIR /app`                | Sets the working directory inside the container            |
| `COPY package*.json ./`       | Copies package.json and package-lock.json                  |
| `RUN npm install`             | Installs all backend dependencies                          |
| `COPY prisma ./prisma`        | Copies the Prisma schema                                   |
| `RUN npx prisma generate`     | Generates the Prisma Client for database access            |
| `COPY src ./src`              | Copies the Express source code                             |
| `EXPOSE 5001`                 | Documents that the container listens on port 5001          |
| `CMD [...]`                   | Runs database migrations, then starts the Express server   |

---

## Step 6 — Create the Client Dockerfile

Create a new file at `client/Dockerfile` with the following content:

### File: `client/Dockerfile`

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy all source code
COPY . .

# Build the Next.js application
RUN npm run build

# Expose the frontend port
EXPOSE 3000

# Start the Next.js production server
CMD ["npm", "start"]
```

### What each line does:

| Line                    | Purpose                                                   |
| ----------------------- | --------------------------------------------------------- |
| `FROM node:20-alpine`   | Uses Node.js 20 as the base image                         |
| `WORKDIR /app`          | Sets the working directory inside the container           |
| `COPY package*.json ./` | Copies package.json and package-lock.json                 |
| `RUN npm install`       | Installs all frontend dependencies                        |
| `COPY . .`              | Copies all frontend source code (app, components, etc.)   |
| `RUN npm run build`     | Builds the Next.js app for production                     |
| `EXPOSE 3000`           | Documents that the container listens on port 3000         |
| `CMD ["npm", "start"]`  | Starts the Next.js production server                      |

---

## Step 7 — Create .dockerignore Files

These files tell Docker which files to **skip** when copying into the container (like `.gitignore` for Docker).

### File: `server/.dockerignore`

Create `server/.dockerignore`:

```txt
node_modules
npm-debug.log
.env
```

### File: `client/.dockerignore`

Create `client/.dockerignore`:

```txt
node_modules
.next
npm-debug.log
.env.local
```

### Why this matters:

- `node_modules` — Will be installed fresh inside the container via `npm install`
- `.next` — Will be rebuilt inside the container via `npm run build`
- `.env` — Sensitive variables are passed via `docker-compose.yml` instead

---

## Step 8 — Update the Frontend API URL

Currently, the API URL is hardcoded in `client/services/api.ts`:

```ts
const API_BASE_URL = 'http://localhost:5001/api';
```

Change it to use an environment variable with a fallback:

```ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
```

### Why this change:

- In local development, it falls back to `http://localhost:5001/api`
- In Docker, the environment variable `NEXT_PUBLIC_API_URL` is set in `docker-compose.yml`
- This makes the app flexible for different environments

---

## Step 9 — Create docker-compose.yml

Create a new file at the project root called `docker-compose.yml`:

### File: `docker-compose.yml`

```yaml
version: "3.8"

services:
  # ── PostgreSQL Database ──────────────────────────────────
  postgres:
    image: postgres:16-alpine
    container_name: calcvault-postgres
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: root
      POSTGRES_DB: calcvault
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ── Backend Server (Express + Prisma) ────────────────────
  server:
    build:
      context: ./server
    container_name: calcvault-server
    restart: always
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      PORT: 5001
      DATABASE_URL: postgresql://postgres:root@postgres:5432/calcvault?schema=public
      JWT_SECRET: your_jwt_secret_key_here
      NODE_ENV: production
    ports:
      - "5001:5001"

  # ── Frontend Client (Next.js) ────────────────────────────
  client:
    build:
      context: ./client
    container_name: calcvault-client
    restart: always
    depends_on:
      - server
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:5001/api
    ports:
      - "3000:3000"

volumes:
  postgres_data:
```

### Key things to understand:

| Setting                            | Purpose                                                              |
| ---------------------------------- | -------------------------------------------------------------------- |
| `image: postgres:16-alpine`        | Uses official PostgreSQL 16 image                                    |
| `POSTGRES_DB: calcvault`           | Automatically creates the `calcvault` database                       |
| `volumes: postgres_data`           | Persists database data even if the container is removed              |
| `healthcheck`                      | Server waits until PostgreSQL is ready before starting               |
| `depends_on: postgres`             | Server starts only after database is healthy                         |
| `DATABASE_URL: ...@postgres:5432`  | Uses `postgres` (service name) instead of `localhost`                |
| `NEXT_PUBLIC_API_URL`              | Tells the frontend where to find the backend API                     |

### Important — Docker Networking:

In your local `.env`, the database URL uses `localhost`:

```env
DATABASE_URL="postgresql://postgres:root@localhost:5432/calcvault?schema=public"
```

Inside Docker, each container is isolated. `localhost` inside the server container does **not** point to the postgres container.

Instead, use the **Docker Compose service name** `postgres`:

```env
DATABASE_URL="postgresql://postgres:root@postgres:5432/calcvault?schema=public"
```

This is already set correctly in the `docker-compose.yml` above.

---

## Step 10 — How to Check if Docker is Working

Before building the project, verify that Docker is properly installed and running.

### Check Docker is running

```bash
docker --version
```

Expected output: `Docker version 27.x.x, build xxxxxxx`

### Check Docker Compose

```bash
docker compose version
```

Expected output: `Docker Compose version v2.x.x`

### Run a simple test container

This command pulls and runs a basic "Hello World" container:

```bash
docker run hello-world
```

Expected output:
```
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

If you see this message, Docker is working correctly!

### Check if Docker Desktop is running

- **Windows:** Look for the Docker whale icon in the system tray (bottom-right corner)
- **macOS:** Look for the Docker icon in the menu bar (top-right corner)
- **Linux:** Run `docker info` — if it shows system information, Docker daemon is running

---

## Step 11 — Build and Run the Containers

Now you have all the required files. Let's build and start everything.

### 10.1 — Open a terminal in the project root

```bash
cd d:\Project\Calculator
```

### 10.2 — Build and start all containers

```bash
docker compose up --build
```

This command will:

1. ✅ Pull the `postgres:16-alpine` image
2. ✅ Pull the `node:20-alpine` image
3. ✅ Build the server Docker image (install deps, generate Prisma client)
4. ✅ Build the client Docker image (install deps, build Next.js)
5. ✅ Start PostgreSQL and wait until it's healthy
6. ✅ Run Prisma migrations on the database
7. ✅ Start the Express backend server
8. ✅ Start the Next.js frontend server

> ⏱️ The first build may take **3–10 minutes** depending on your internet speed. Subsequent builds are faster due to Docker caching.

### 10.3 — Run in the background (detached mode)

If you prefer to run containers in the background:

```bash
docker compose up --build -d
```

---

## Step 12 — Verify Everything is Working

### 11.1 — Check container status

```bash
docker compose ps
```

You should see 3 containers running:

```
NAME                  STATUS
calcvault-postgres    Up (healthy)
calcvault-server      Up
calcvault-client      Up
```

### 11.2 — Open the application

| Service   | URL                             |
| --------- | ------------------------------- |
| Frontend  | http://localhost:3000            |
| Backend   | http://localhost:5001            |
| API Test  | http://localhost:5001/api/calculations |

### 11.3 — Check container logs (if something goes wrong)

```bash
# All logs
docker compose logs

# Specific service logs
docker compose logs server
docker compose logs client
docker compose logs postgres

# Follow logs in real-time
docker compose logs -f server
```

---

## Step 13 — Useful Docker Commands

### Stop all containers

```bash
docker compose down
```

### Stop and remove all data (including database)

```bash
docker compose down -v
```

### Rebuild only one service

```bash
docker compose up --build server
```

### Enter a running container's shell

```bash
# Enter server container
docker exec -it calcvault-server sh

# Enter postgres container
docker exec -it calcvault-postgres psql -U postgres -d calcvault
```

### Remove all Docker images/containers (clean slate)

```bash
docker system prune -a
```

---

## Troubleshooting

### Problem: "Port 5432 already in use"

Your local PostgreSQL is running. Either stop it or change the port in `docker-compose.yml`:

```yaml
ports:
  - "5433:5432"   # Maps to host port 5433 instead
```

### Problem: "Server can't connect to database"

Make sure the `DATABASE_URL` in docker-compose.yml uses `postgres` (service name), not `localhost`:

```
DATABASE_URL: postgresql://postgres:root@postgres:5432/calcvault?schema=public
                                         ^^^^^^^^
                                         This must be the service name
```

### Problem: "NEXT_PUBLIC_API_URL not working"

`NEXT_PUBLIC_*` environment variables in Next.js are embedded at **build time**. If you change the URL after building, you need to rebuild:

```bash
docker compose up --build client
```

### Problem: "Docker command not found"

Make sure Docker Desktop is installed and **running**. Check the system tray for the whale icon.

---

## Final File Checklist

After following all steps, your project should have these new files:

```
Calculator/
├── docker-compose.yml          ← NEW (project root)
├── client/
│   ├── Dockerfile              ← NEW
│   ├── .dockerignore           ← NEW
│   └── services/api.ts         ← MODIFIED (env variable)
├── server/
│   ├── Dockerfile              ← NEW
│   └── .dockerignore           ← NEW
└── ...
```

### Quick Start Summary

```bash
# 1. Make sure Docker Desktop is running
# 2. Open terminal in project root
cd d:\Project\Calculator

# 3. Build and run everything
docker compose up --build

# 4. Open browser
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
```

That's it! Your entire application is now running in Docker containers. 🐳

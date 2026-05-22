# CalcVault - Premium Calculator Application

A full-stack calculator application built with Next.js and Node.js, featuring a modern glassmorphism UI, calculation history, and analytics.

## Features

- **Modern Calculator** - Clean interface with glassmorphism design
- **Calculation History** - View and manage past calculations
- **Analytics Dashboard** - Track total calculations and favorites
- **Responsive Design** - Works on desktop and mobile devices
- **Real-time Updates** - Instant calculation results

## Tech Stack

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Zustand (State Management)
- Axios (API Client)
- Framer Motion (Animations)

### Backend
- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- Math.js (Calculation Engine)

## Project Structure

```
calcvault/
├── client/           # Next.js Frontend
│   ├── app/          # App router pages
│   ├── components/   # React components
│   ├── services/     # API services
│   ├── store/        # Zustand store
│   └── types/        # TypeScript types
│
├── server/           # Node.js Backend
│   ├── src/
│   │   ├── config/   # Configuration files
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── app.js
│   └── prisma/
│       └── schema.prisma
│
└── README.md
```

## Quick Start

### Option 1: Using Docker (Recommended)

The fastest way to run the entire application with zero setup:

```bash
# 1. Make sure Docker Desktop is installed and running
# 2. Build and start all containers
docker compose up --build

# 3. Open in browser
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
```

### Option 2: Manual Setup (Without Docker)

```bash
# 1. Set up database (PostgreSQL must be running)
# Create database: calcvault

# 2. Install and start backend (in terminal 1)
cd server
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run dev

# 3. Install and start frontend (in terminal 2)
cd client
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

---

## Setup Instructions

### Prerequisites

- **Node.js** 18+ (with npm or yarn)
- **PostgreSQL** 14+ (must be running, only for manual setup)
- **Git** (for cloning the repository)
- **Docker Desktop** (optional, for Docker setup)

---

## Docker Setup (Recommended)

Docker runs the entire application (PostgreSQL + Backend + Frontend) in isolated containers, so you don't need to install Node.js or PostgreSQL locally.

### Quick Start with Docker

```bash
# 1. Make sure Docker Desktop is running
#    (Check system tray for the whale icon)

# 2. Build and start everything in one command
docker compose up --build

# 3. Access the application
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
```

### Run in Background

```bash
docker compose up --build -d
```

### Stop All Containers

```bash
docker compose down
```

### View Logs

```bash
docker compose logs -f
```

### Rebuild a Specific Service

```bash
docker compose up --build server
```

### Docker Architecture

The application runs in **3 containers**:

| Container | Service | Port |
|-----------|---------|------|
| `calcvault-postgres` | PostgreSQL 16 | 5432 |
| `calcvault-server` | Express Backend API | 5001 |
| `calcvault-client` | Next.js Frontend | 3000 |

### Docker Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Orchestrates all 3 containers |
| `server/Dockerfile` | Backend container build instructions |
| `client/Dockerfile` | Frontend container build instructions (multi-stage build) |
| `server/.dockerignore` | Files excluded from backend Docker build |
| `client/.dockerignore` | Files excluded from frontend Docker build |

> **Note:** The Dockerfiles use **multi-stage builds** for smaller image sizes and run containers as **non-root users** for security.

### Troubleshooting Docker

**Port 5432 already in use:**
Your local PostgreSQL is running. Either stop it or change the port in `docker-compose.yml` to `"5433:5432"`.

**Server can't connect to database:**
Ensure `DATABASE_URL` in `docker-compose.yml` uses `postgres` (service name), not `localhost`.

**Containers won't start:**
Check logs: `docker compose logs`

---

## Manual Setup (Without Docker)

### 1. Clone and Install

```bash
git clone <repository-url>
cd calcvault
```

### 2. Database Setup

Make sure PostgreSQL is running, then create a database named `calcvault`:

```sql
CREATE DATABASE calcvault;
```

> **Note:** If you prefer a different database name, update `DATABASE_URL` in `server/.env`.

### 3. Backend Setup

```bash
cd server
npm install
```

Configure environment variables in `server/.env`:

```env
# Server port
PORT=5001

# Database connection (update with your PostgreSQL credentials)
DATABASE_URL="postgresql://postgres:root@localhost:5432/calcvault?schema=public"

# JWT secret for authentication (change this in production!)
JWT_SECRET=your_jwt_secret_key_here

# Node environment
NODE_ENV=development
```

> **Important:** Never commit `.env` to version control.

Run Prisma migrations:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Start the backend server:

```bash
npm run dev
```

The API will be available at `http://localhost:5001`

### 4. Frontend Setup

Open a **new terminal** and navigate to the client directory:

```bash
cd client
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

---

## Production Deployment

For deploying to a production server (e.g., AWS EC2, DigitalOcean), see the comprehensive deployment guide:

➡️ **`server/DOCKER_SERVER_DEPLOYMENT.md`**

This guide covers:
- Installing Docker on a Linux server
- Setting up Nginx reverse proxy with SSL (Let's Encrypt)
- Database backups (automated)
- Security hardening (firewall, fail2ban, non-root users)
- Monitoring and troubleshooting

### Quick Deploy to Server

```bash
# SSH into your server
ssh root@your-server-ip

# Install Docker
curl -fsSL https://get.docker.com | sh

# Clone the project
git clone https://github.com/bidyut0293/calculator.git /opt/calcvault
cd /opt/calcvault

# Create production environment file
cat > server/.env.production << 'EOF'
PORT=5001
DATABASE_URL=postgresql://calcvault_user:STRONG_PASSWORD@postgres:5432/calcvault_prod?schema=public
JWT_SECRET=$(openssl rand -hex 64)
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
EOF

# Deploy
docker compose up --build -d
```

---

## API Endpoints

### Calculations
- `POST /api/calculations` - Create a new calculation
- `GET /api/calculations` - Get all calculations
- `DELETE /api/calculations/:id` - Delete a calculation

### Analytics
- `GET /api/analytics` - Get analytics data

## Testing the Application

1. **Start PostgreSQL** - Ensure your PostgreSQL server is running (or use Docker)
2. **Start Backend** - Run server
3. **Start Frontend** - Run client
4. **Open Browser** - Navigate to `http://localhost:3000`

### Test Calculator
1. Click numbers and operators to build an expression
2. Press `=` to calculate
3. The result will be displayed and saved to history

### Test History
- View all past calculations in the History panel
- Delete calculations using the delete button

### Test Analytics
- View total calculations count
- View favorites count

## Troubleshooting

### Common Issues

**PostgreSQL connection error:**
- Ensure PostgreSQL service is running
- Verify credentials in `server/.env` match your PostgreSQL setup
- Check that the database `calcvault` exists

**Port already in use:**
- Port 5001 (backend) or 3000 (frontend) may be occupied
- Change the port in `.env` (backend) or use `npm run dev -- -p 3001` (frontend)

**Docker: Port 5432 already in use:**
- Your local PostgreSQL is running. Stop it or change port mapping: `"5433:5432"`

**Docker: Server can't connect to database:**
- Ensure `DATABASE_URL` uses `postgres` (Docker service name), not `localhost`

**Prisma migration errors:**
- Run `npx prisma generate` to regenerate the Prisma client
- If migrations fail, try `npx prisma migrate reset` (warning: clears database)

**Module not found errors:**
- Delete `node_modules` folders and run `npm install` in both `server/` and `client/`

## Future Enhancements

- Scientific calculator mode
- Keyboard shortcuts
- Search and filter history
- Charts and graphs in analytics
- Dark/Light theme toggle
- Export/Import calculations
- Authentication system
- PWA support

## License

MIT

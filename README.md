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

For experienced developers, here's the fastest way to get running:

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

## Setup Instructions

### Prerequisites

- **Node.js** 18+ (with npm or yarn)
- **PostgreSQL** 14+ (must be running)
- **Git** (for cloning the repository)

### 1. Clone and Install

Clone the repository (if not already done):

```bash
git clone <repository-url>
cd calcvault
```

### 2. Database Setup

Make sure PostgreSQL is running, then create a database named `calcvault`:

```sql
CREATE DATABASE calcvault;
```

> **Note:** If you prefer a different database name, you'll need to update the `DATABASE_URL` in `server/.env`.

### 3. Backend Setup

Open a terminal and navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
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

> **Important:** The `.env` file contains sensitive information. Never commit it to version control. A `.env.example` file is provided with placeholder values.

Run Prisma migrations to set up the database schema:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Start the backend server:

```bash
npm run dev
```

The API will be available at `http://localhost:5001`

> **Optional:** You can use Prisma Studio to visually browse your database:
> ```bash
> npm run prisma:studio
> ```
> This opens a web interface at `http://localhost:5555`.

### 4. Frontend Setup

Open a **new terminal** (keep the backend running) and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## API Endpoints

### Calculations
- `POST /api/calculations` - Create a new calculation
- `GET /api/calculations` - Get all calculations
- `DELETE /api/calculations/:id` - Delete a calculation

### Analytics
- `GET /api/analytics` - Get analytics data

## Testing the Application

1. **Start PostgreSQL** - Ensure your PostgreSQL server is running
2. **Start Backend** - Run `npm run dev` in the `server` directory
3. **Start Frontend** - Run `npm run dev` in the `client` directory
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

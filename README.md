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

## Setup Instructions

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Database Setup

Make sure PostgreSQL is running and create a database named `calcvault`:

```sql
CREATE DATABASE calcvault;
```

### 2. Backend Setup

Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

Update the database connection in `server/.env` if needed:

```env
PORT=5001
DATABASE_URL="postgresql://postgres:root@localhost:5432/calcvault?schema=public"
```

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

### 3. Frontend Setup

Open a new terminal and navigate to the client directory:

```bash
cd client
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
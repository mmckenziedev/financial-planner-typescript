# Financial Planner — Budget Tracker

A web application for tracking personal finances by uploading bank and credit card statement CSV files.

## Prerequisites

- **Node.js LTS** e.g. v22 ([download](https://nodejs.org/))
- **npm** comes with Node.js

## Getting Started

```bash
# Install all dependencies (backend + frontend)
npm install

# Start the development servers (backend on :3001, frontend on :5173)
npm run dev
```

That's it! The database is automatically created on first run.

## How to Use

1. Open http://localhost:5173 in your browser
2. Enter any name to "sign in" (no password needed)
3. Upload a CSV bank statement (sample files are in the `samples/` directory)
4. View, search, and manage your transactions

## Project Structure

```
financial-planner-typescript/
├── package.json                    # Root monorepo config (npm workspaces)
├── backend/                        # Express API server
│   ├── src/
│   │   ├── index.ts                # Server entry point (port 3001)
│   │   ├── app.ts                  # Express app setup
│   │   ├── db/
│   │   │   ├── database.ts         # SQLite connection (WAL mode)
│   │   │   └── migrations.ts       # Schema creation
│   │   ├── middleware/
│   │   │   └── errorHandler.ts     # Global error handler
│   │   ├── repositories/
│   │   │   ├── userRepository.ts   # User data access
│   │   │   └── transactionRepository.ts
│   │   ├── routes/
│   │   │   ├── users.ts            # User login endpoint
│   │   │   └── transactions.ts     # Transaction CRUD + upload
│   │   └── services/
│   │       └── csvParser.ts        # CSV parsing logic
│   ├── data/                       # SQLite database files (auto-created)
│   └── __tests__/                  # Backend tests
├── frontend/                       # React + Vite app
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx                # Entry point
│   │   ├── App.tsx                 # Main component
│   │   ├── api/
│   │   │   └── budgetApi.ts        # API client
│   │   ├── components/
│   │   │   ├── LoginForm.tsx       # Username sign-in form
│   │   │   ├── FileUpload.tsx      # CSV file upload
│   │   │   ├── TransactionTable.tsx # Transaction list
│   │   │   └── SearchBar.tsx       # Search/filter bar
│   │   ├── hooks/
│   │   │   └── useTransactions.ts  # Transaction data hook
│   │   └── types/
│   │       └── budget.ts           # TypeScript interfaces
│   └── __tests__/                  # Frontend tests
└── samples/                        # Sample CSV files for testing
    ├── checking/                   # 12 monthly checking statements
    └── credit-card/                # 12 monthly credit card statements
```

## Available Scripts

| Command         | Description                                     |
| --------------- | ----------------------------------------------- |
| `npm run dev`   | Start both backend and frontend for development |
| `npm test`      | Run all tests (backend + frontend)              |
| `npm run build` | Build both projects for production              |

## API

The backend serves a REST API at http://localhost:3001/api.

| Method | Endpoint                   | Description                        |
| ------ | -------------------------- | ---------------------------------- |
| POST   | `/api/users/login`         | Create or login with a username    |
| POST   | `/api/transactions/upload` | Upload a CSV file of transactions  |
| GET    | `/api/transactions`        | Get all transactions for a user    |
| DELETE | `/api/transactions`        | Delete all transactions for a user |

### CSV Format

The upload endpoint accepts CSV files with these columns (case-insensitive):

- `date` (or `transactiondate`, `posteddate`) — optional
- `description` (or `desc`) — required
- `amount` (or `amt`, `value`) — required
- `category` — required

Both comma and tab delimiters are auto-detected. Sample CSV files are included in the `samples/` directory.

## Tech Stack

- **Backend:** Express.js, TypeScript, SQLite (better-sqlite3)
- **Frontend:** React, TypeScript, Vite
- **Testing:** Vitest, Supertest, React Testing Library

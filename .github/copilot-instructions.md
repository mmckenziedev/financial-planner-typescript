# AI Assistant Instructions — Financial Planner

## Project Overview

Financial Planner is a personal budgeting web application for tracking income and expenses by uploading bank/credit card statement CSV files. It is a monorepo with a backend API and a React frontend.

## Technology Stack

- **Language**: TypeScript (strict mode)
- **Backend**: Express.js v4 running on Node.js
- **Frontend**: React 18+ with Vite as the build tool
- **Database**: SQLite via `better-sqlite3` (synchronous API)
- **File Upload**: multer for multipart form handling
- **Testing**: Vitest for both backend and frontend, Supertest for API tests, React Testing Library for component tests
- **Package Management**: npm workspaces (monorepo)

## Project Structure

- `backend/` — Express API server
  - `src/db/` — Database connection, schema migrations
  - `src/routes/` — Express route handlers (users, transactions)
  - `src/services/` — Business logic (CSV parsing)
  - `src/repositories/` — Data access layer (repository pattern)
  - `src/middleware/` — Express middleware (error handling)
  - `__tests__/` — API integration tests
- `frontend/` — React + Vite application
  - `src/components/` — React UI components
  - `src/api/` — API client functions
  - `src/types/` — TypeScript type definitions
  - `src/hooks/` — Custom React hooks
  - `__tests__/` — Component tests
- `samples/` — Sample CSV files for testing uploads

## Coding Conventions

- Use **TypeScript strict mode** throughout
- Backend uses the **repository pattern** for data access
- API responses follow a consistent shape: `{ data }` for results
- Use **express-validator** for request validation
- Use **multer** for file upload handling
- Frontend uses **functional components** with hooks
- Tests use **Vitest** (`describe`/`it`/`expect` syntax)

## Database

- SQLite database file is stored at `backend/data/budgeting.db`
- Database is auto-created on first run
- Schema has two tables: `users` (name PK) and `transactions` (with FK to users)

## API Endpoints

| Method | Path                     | Description                      |
| ------ | ------------------------ | -------------------------------- |
| POST   | /api/users/login         | Create/login user by name        |
| POST   | /api/transactions/upload | Upload CSV file of transactions  |
| GET    | /api/transactions        | Get transactions for a user      |
| DELETE | /api/transactions        | Delete all transactions for user |

## CSV Format

Supported columns (case-insensitive): `date`, `description`/`desc`, `amount`/`amt`/`value`, `category`. Auto-detects comma vs tab delimiters.

## Running the Project

```bash
npm install      # Install all dependencies
npm run dev      # Start backend (:3001) and frontend (:5173)
npm test         # Run all tests
```

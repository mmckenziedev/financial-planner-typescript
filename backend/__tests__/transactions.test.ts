import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import Database from 'better-sqlite3';
import express from 'express';
import { Router, Request, Response } from 'express';
import { TransactionRepository } from '../src/repositories/transactionRepository';
import { UserRepository } from '../src/repositories/userRepository';
import { runMigrations } from '../src/db/migrations';

let db: Database.Database;

function createTestApp(db: Database.Database) {
  const app = express();
  app.use(express.json());
  const repo = new TransactionRepository(db);
  const router = Router();

  // Replicate GET /api/transactions from src/routes/transactions.ts
  router.get('/', (req: Request, res: Response) => {
    const userName = req.query.userName as string;

    if (!userName || !userName.trim()) {
      res.status(400).json({ error: 'userName query parameter is required' });
      return;
    }

    const transactions = repo.findByUser(userName);
    res.status(200).json({ data: transactions });
  });

  // Replicate DELETE /api/transactions from src/routes/transactions.ts
  router.delete('/', (req: Request, res: Response) => {
    const userName = req.query.userName as string;

    if (!userName || !userName.trim()) {
      res.status(400).json({ error: 'userName query parameter is required' });
      return;
    }

    repo.deleteByUser(userName);
    res.status(204).send();
  });

  app.use('/api/transactions', router);
  return app;
}

/** Insert a user so foreign key constraints are satisfied */
function seedUser(db: Database.Database, name: string) {
  const userRepo = new UserRepository(db);
  userRepo.findOrCreate(name);
}

/** Insert test transactions directly via the repository */
function seedTransactions(
  db: Database.Database,
  userName: string,
  rows: {
    date: string | null;
    description: string;
    amount: number;
    category: string;
  }[],
) {
  const repo = new TransactionRepository(db);
  repo.insertBatch(userName, 'test-seed.csv', rows);
}

describe('GET /api/transactions', () => {
  let app: express.Express;

  beforeEach(() => {
    db = new Database(':memory:');
    db.pragma('foreign_keys = ON');
    runMigrations(db);
    app = createTestApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should return empty array when no transactions', async () => {
    seedUser(db, 'Alice');

    const res = await request(app)
      .get('/api/transactions')
      .query({ userName: 'Alice' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [] });
  });

  it('should return transactions for a user', async () => {
    seedUser(db, 'Alice');
    seedTransactions(db, 'Alice', [
      {
        date: '2024-01-15',
        description: 'Groceries',
        amount: -52.3,
        category: 'Food',
      },
      {
        date: '2024-01-20',
        description: 'Paycheck',
        amount: 3000,
        category: 'Income',
      },
    ]);

    const res = await request(app)
      .get('/api/transactions')
      .query({ userName: 'Alice' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    // Ordered by date DESC, id DESC
    expect(res.body.data[0].description).toBe('Paycheck');
    expect(res.body.data[1].description).toBe('Groceries');
  });

  it('should require userName query param', async () => {
    const res = await request(app).get('/api/transactions');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'userName query parameter is required' });
  });

  it('should only return transactions for the specified user', async () => {
    seedUser(db, 'Alice');
    seedUser(db, 'Bob');
    seedTransactions(db, 'Alice', [
      {
        date: '2024-01-15',
        description: 'Alice Groceries',
        amount: -50,
        category: 'Food',
      },
    ]);
    seedTransactions(db, 'Bob', [
      {
        date: '2024-01-16',
        description: 'Bob Coffee',
        amount: -5,
        category: 'Food',
      },
    ]);

    const res = await request(app)
      .get('/api/transactions')
      .query({ userName: 'Alice' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].description).toBe('Alice Groceries');
  });
});

describe('DELETE /api/transactions', () => {
  let app: express.Express;

  beforeEach(() => {
    db = new Database(':memory:');
    db.pragma('foreign_keys = ON');
    runMigrations(db);
    app = createTestApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should delete all transactions for a user', async () => {
    seedUser(db, 'Alice');
    seedTransactions(db, 'Alice', [
      {
        date: '2024-01-15',
        description: 'Groceries',
        amount: -52.3,
        category: 'Food',
      },
      {
        date: '2024-01-20',
        description: 'Paycheck',
        amount: 3000,
        category: 'Income',
      },
    ]);

    await request(app).delete('/api/transactions').query({ userName: 'Alice' });

    // Verify via GET
    const res = await request(app)
      .get('/api/transactions')
      .query({ userName: 'Alice' });

    expect(res.body.data).toHaveLength(0);
  });

  it('should return 204 status', async () => {
    seedUser(db, 'Alice');

    const res = await request(app)
      .delete('/api/transactions')
      .query({ userName: 'Alice' });

    expect(res.status).toBe(204);
  });

  it('should not delete transactions for other users', async () => {
    seedUser(db, 'Alice');
    seedUser(db, 'Bob');
    seedTransactions(db, 'Alice', [
      {
        date: '2024-01-15',
        description: 'Alice tx',
        amount: -10,
        category: 'Food',
      },
    ]);
    seedTransactions(db, 'Bob', [
      {
        date: '2024-01-16',
        description: 'Bob tx',
        amount: -20,
        category: 'Food',
      },
    ]);

    await request(app).delete('/api/transactions').query({ userName: 'Alice' });

    // Bob's transactions should still exist
    const res = await request(app)
      .get('/api/transactions')
      .query({ userName: 'Bob' });

    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].description).toBe('Bob tx');
  });

  it('should require userName query param', async () => {
    const res = await request(app).delete('/api/transactions');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'userName query parameter is required' });
  });
});

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import Database from 'better-sqlite3';
import express from 'express';
import { Router, Request, Response } from 'express';
import { UserRepository } from '../src/repositories/userRepository';
import { runMigrations } from '../src/db/migrations';

let db: Database.Database;

function createTestApp(db: Database.Database) {
  const app = express();
  app.use(express.json());
  const repo = new UserRepository(db);
  const router = Router();

  // Replicate the login route logic from src/routes/users.ts
  router.post('/', (req: Request, res: Response) => {
    const { name } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Name is required' });
      return;
    }

    const trimmedName = name.trim();
    const user = repo.findOrCreate(trimmedName);

    res.status(200).json({ data: { name: user.name } });
  });

  app.use('/api/users/login', router);
  return app;
}

describe('User Login API', () => {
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

  it('should create a new user and return their name', async () => {
    const res = await request(app)
      .post('/api/users/login')
      .send({ name: 'Alice' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { name: 'Alice' } });
  });

  it('should return existing user if already exists', async () => {
    // Create user first
    await request(app).post('/api/users/login').send({ name: 'Bob' });

    // Login again
    const res = await request(app)
      .post('/api/users/login')
      .send({ name: 'Bob' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { name: 'Bob' } });

    // Verify only one row in DB
    const count = db
      .prepare('SELECT COUNT(*) as cnt FROM users WHERE name = ?')
      .get('Bob') as { cnt: number };
    expect(count.cnt).toBe(1);
  });

  it('should require a non-empty name', async () => {
    const res = await request(app).post('/api/users/login').send({ name: '' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name is required' });
  });

  it('should reject missing name field', async () => {
    const res = await request(app).post('/api/users/login').send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name is required' });
  });

  it('should trim whitespace from name', async () => {
    const res = await request(app)
      .post('/api/users/login')
      .send({ name: '  Charlie  ' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { name: 'Charlie' } });
  });
});

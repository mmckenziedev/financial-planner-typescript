import Database from 'better-sqlite3';
import { getDatabase } from '../db/database';

export class UserRepository {
  private db: Database.Database;

  constructor(db?: Database.Database) {
    this.db = db ?? getDatabase();
  }

  findOrCreate(name: string): { name: string } {
    const insertStmt = this.db.prepare(
      'INSERT OR IGNORE INTO users (name) VALUES (?)',
    );
    insertStmt.run(name);

    const selectStmt = this.db.prepare('SELECT name FROM users WHERE name = ?');
    return selectStmt.get(name) as { name: string };
  }
}

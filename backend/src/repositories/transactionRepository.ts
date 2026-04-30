import Database from 'better-sqlite3';
import { getDatabase } from '../db/database';

export interface TransactionRecord {
  id: number;
  user_name: string;
  transaction_date: string | null;
  description: string;
  amount: number;
  category: string;
  source_file: string;
  uploaded_at_utc: string;
}

export interface TransactionView {
  date: string | null;
  description: string;
  amount: number;
  category: string;
}

export class TransactionRepository {
  private db: Database.Database;

  constructor(db?: Database.Database) {
    this.db = db ?? getDatabase();
  }

  findByUser(userName: string): TransactionView[] {
    const stmt = this.db.prepare(
      `SELECT transaction_date as date, description, amount, category
       FROM transactions
       WHERE user_name = ?
       ORDER BY transaction_date DESC, id DESC`,
    );
    return stmt.all(userName) as TransactionView[];
  }

  insertBatch(
    userName: string,
    sourceFile: string,
    rows: {
      date: string | null;
      description: string;
      amount: number;
      category: string;
    }[],
  ): number {
    const uploadedAt = new Date().toISOString();
    const insertStmt = this.db.prepare(
      `INSERT INTO transactions (user_name, transaction_date, description, amount, category, source_file, uploaded_at_utc)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );

    const insertAll = this.db.transaction((rows: (typeof arguments)[2]) => {
      let count = 0;
      for (const row of rows) {
        insertStmt.run(
          userName,
          row.date,
          row.description,
          row.amount,
          row.category,
          sourceFile,
          uploadedAt,
        );
        count++;
      }
      return count;
    });

    return insertAll(rows);
  }

  deleteByUser(userName: string): number {
    const stmt = this.db.prepare(
      'DELETE FROM transactions WHERE user_name = ?',
    );
    const result = stmt.run(userName);
    return result.changes;
  }
}

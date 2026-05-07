import * as path from 'path';

import { Injectable, OnModuleInit } from '@nestjs/common';
import Database from 'better-sqlite3';

import { ConfigService } from '../config/config.service';

export interface Session {
  id: number;
  created_at: string;
  ended_at: string | null;
  is_active: number;
}

export interface Message {
  id: number;
  session_id: number;
  role: string;
  content: string;
  created_at: string;
}

@Injectable()
export class DatabaseService implements OnModuleInit {
  private db: Database.Database;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const dbPath = path.resolve(process.cwd(), this.config.databasePath);
    this.db = new Database(dbPath);
    this.initDb();
  }

  private initDb() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        ended_at DATETIME,
        is_active INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER,
        role TEXT,
        content TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      );
    `);
  }

  createSession(): number {
    const stmt = this.db.prepare('INSERT INTO sessions DEFAULT VALUES');
    const result = stmt.run();
    return result.lastInsertRowid as number;
  }

  endSession(sessionId: number): boolean {
    const stmt = this.db.prepare(
      'UPDATE sessions SET is_active = 0, ended_at = CURRENT_TIMESTAMP WHERE id = ? AND is_active = 1',
    );
    const result = stmt.run(sessionId);
    return result.changes > 0;
  }

  getSession(sessionId: number): Session | undefined {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?');
    return stmt.get(sessionId) as Session | undefined;
  }

  addMessage(sessionId: number, role: string, content: string): number {
    const stmt = this.db.prepare(
      'INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)',
    );
    const result = stmt.run(sessionId, role, content);
    return result.lastInsertRowid as number;
  }

  getSessionMessages(sessionId: number): Message[] {
    const stmt = this.db.prepare(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC',
    );
    return stmt.all(sessionId) as Message[];
  }

  getAllSessions(): Session[] {
    const stmt = this.db.prepare('SELECT * FROM sessions ORDER BY created_at DESC');
    return stmt.all() as Session[];
  }
}

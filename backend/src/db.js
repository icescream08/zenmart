import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import 'dotenv/config';

const dbPath = path.resolve(process.env.DB_PATH || './zenmart.db');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export default db;

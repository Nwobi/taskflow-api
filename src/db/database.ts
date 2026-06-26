import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { env } from "../config/env";
import { logger } from "../utils/logger";

let db: DatabaseSync | null = null;

function ensureDirExists(filePath: string): void {
  if (filePath === ":memory:") return;
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function runMigrations(database: DatabaseSync): void {
  const migrationsDir = path.join(__dirname, "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");
    database.exec(sql);
  }
  logger.info(`Applied ${files.length} migration file(s)`);
}

/**
 * Returns the singleton database connection, creating and migrating it on
 * first access. Call resetDatabase() in tests to get a clean in-memory DB.
 */
export function getDb(): DatabaseSync {
  if (!db) {
    ensureDirExists(env.DB_PATH);
    db = new DatabaseSync(env.DB_PATH);
    db.exec("PRAGMA foreign_keys = ON;");
    runMigrations(db);
  }
  return db;
}

/** Closes and discards the current connection. Mainly used by tests. */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

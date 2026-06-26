import { beforeEach } from "vitest";
import { closeDatabase, getDb } from "../src/db/database";

beforeEach(() => {
  // A fresh :memory: SQLite connection on every test = a clean schema with
  // no leftover rows, so tests never depend on execution order.
  closeDatabase();
  getDb();
});

import { getDb } from "../../db/database";

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
}

export const userRepository = {
  create(email: string, passwordHash: string, name: string): UserRow {
    const result = getDb()
      .prepare("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)")
      .run(email, passwordHash, name);
    return this.findById(Number(result.lastInsertRowid))!;
  },

  findByEmail(email: string): UserRow | undefined {
    return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email) as UserRow | undefined;
  },

  findById(id: number): UserRow | undefined {
    return getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
  },
};

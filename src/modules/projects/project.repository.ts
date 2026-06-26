import { getDb } from "../../db/database";

export interface ProjectRow {
  id: number;
  owner_id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListProjectsOptions {
  ownerId: number;
  search?: string;
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const projectRepository = {
  create(ownerId: number, name: string, description: string | null): ProjectRow {
    const result = getDb()
      .prepare("INSERT INTO projects (owner_id, name, description) VALUES (?, ?, ?)")
      .run(ownerId, name, description);
    return this.findById(Number(result.lastInsertRowid))!;
  },

  findById(id: number): ProjectRow | undefined {
    return getDb().prepare("SELECT * FROM projects WHERE id = ?").get(id) as ProjectRow | undefined;
  },

  list({ ownerId, search, page, pageSize }: ListProjectsOptions): PaginatedResult<ProjectRow> {
    const db = getDb();
    const offset = (page - 1) * pageSize;
    const likeTerm = `%${search ?? ""}%`;

    const items = db
      .prepare(
        `SELECT * FROM projects
         WHERE owner_id = ? AND name LIKE ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(ownerId, likeTerm, pageSize, offset) as unknown as ProjectRow[];

    const { total } = db
      .prepare(`SELECT COUNT(*) as total FROM projects WHERE owner_id = ? AND name LIKE ?`)
      .get(ownerId, likeTerm) as { total: number };

    return { items, total, page, pageSize };
  },

  update(
    id: number,
    fields: Partial<Pick<ProjectRow, "name" | "description">>
  ): ProjectRow | undefined {
    const current = this.findById(id);
    if (!current) return undefined;

    const name = fields.name ?? current.name;
    const description = fields.description !== undefined ? fields.description : current.description;

    getDb()
      .prepare(
        "UPDATE projects SET name = ?, description = ?, updated_at = datetime('now') WHERE id = ?"
      )
      .run(name, description, id);

    return this.findById(id);
  },

  delete(id: number): void {
    getDb().prepare("DELETE FROM projects WHERE id = ?").run(id);
  },
};

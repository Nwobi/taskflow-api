import { getDb } from "../../db/database";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface TaskRow {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListTasksOptions {
  projectId: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const taskRepository = {
  create(input: {
    projectId: number;
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: string | null;
  }): TaskRow {
    const result = getDb()
      .prepare(
        "INSERT INTO tasks (project_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)"
      )
      .run(input.projectId, input.title, input.description, input.priority, input.dueDate);
    return this.findById(Number(result.lastInsertRowid))!;
  },

  findById(id: number): TaskRow | undefined {
    return getDb().prepare("SELECT * FROM tasks WHERE id = ?").get(id) as TaskRow | undefined;
  },

  list({
    projectId,
    status,
    priority,
    page,
    pageSize,
  }: ListTasksOptions): PaginatedResult<TaskRow> {
    const db = getDb();
    const offset = (page - 1) * pageSize;

    const conditions = ["project_id = ?"];
    const params: (string | number)[] = [projectId];

    if (status) {
      conditions.push("status = ?");
      params.push(status);
    }
    if (priority) {
      conditions.push("priority = ?");
      params.push(priority);
    }

    const whereClause = conditions.join(" AND ");

    const items = db
      .prepare(`SELECT * FROM tasks WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, pageSize, offset) as unknown as TaskRow[];

    const { total } = db
      .prepare(`SELECT COUNT(*) as total FROM tasks WHERE ${whereClause}`)
      .get(...params) as { total: number };

    return { items, total, page, pageSize };
  },

  update(
    id: number,
    fields: Partial<Pick<TaskRow, "title" | "description" | "status" | "priority" | "due_date">>
  ): TaskRow | undefined {
    const current = this.findById(id);
    if (!current) return undefined;

    const merged = {
      title: fields.title ?? current.title,
      description: fields.description !== undefined ? fields.description : current.description,
      status: fields.status ?? current.status,
      priority: fields.priority ?? current.priority,
      due_date: fields.due_date !== undefined ? fields.due_date : current.due_date,
    };

    getDb()
      .prepare(
        `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(merged.title, merged.description, merged.status, merged.priority, merged.due_date, id);

    return this.findById(id);
  },

  delete(id: number): void {
    getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id);
  },
};

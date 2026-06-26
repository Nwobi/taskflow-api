import { describe, it, expect } from "vitest";
import request from "supertest";
import { app, registerTestUser } from "../helpers";

async function createProject(token: string, name = "Test Project") {
  const res = await request(app)
    .post("/api/projects")
    .set("Authorization", `Bearer ${token}`)
    .send({ name });
  return res.body;
}

describe("Tasks API", () => {
  it("creates a task under a project the user owns", async () => {
    const user = await registerTestUser();
    const project = await createProject(user.token);

    const res = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: "Write README", priority: "high" });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Write README");
    expect(res.body.status).toBe("todo");
    expect(res.body.priority).toBe("high");
  });

  it("rejects task creation for a project owned by someone else", async () => {
    const owner = await registerTestUser();
    const intruder = await registerTestUser();
    const project = await createProject(owner.token);

    const res = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${intruder.token}`)
      .send({ title: "Sneaky task" });

    expect(res.status).toBe(403);
  });

  it("lists tasks for a project, filtered by status", async () => {
    const user = await registerTestUser();
    const project = await createProject(user.token);

    const t1 = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: "Task A" });

    await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: "Task B" });

    await request(app)
      .patch(`/api/tasks/${t1.body.id}`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ status: "done" });

    const doneTasks = await request(app)
      .get(`/api/projects/${project.id}/tasks?status=done`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(doneTasks.body.total).toBe(1);
    expect(doneTasks.body.items[0].title).toBe("Task A");
  });

  it("updates a task's status and priority", async () => {
    const user = await registerTestUser();
    const project = await createProject(user.token);
    const task = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: "Ship feature" });

    const updated = await request(app)
      .patch(`/api/tasks/${task.body.id}`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ status: "in_progress", priority: "low" });

    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe("in_progress");
    expect(updated.body.priority).toBe("low");
  });

  it("rejects an invalid status value with 400", async () => {
    const user = await registerTestUser();
    const project = await createProject(user.token);
    const task = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: "Task" });

    const res = await request(app)
      .patch(`/api/tasks/${task.body.id}`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ status: "not_a_real_status" });

    expect(res.status).toBe(400);
  });

  it("deletes a task", async () => {
    const user = await registerTestUser();
    const project = await createProject(user.token);
    const task = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: "Delete me" });

    const del = await request(app)
      .delete(`/api/tasks/${task.body.id}`)
      .set("Authorization", `Bearer ${user.token}`);
    expect(del.status).toBe(204);

    const getAfter = await request(app)
      .get(`/api/tasks/${task.body.id}`)
      .set("Authorization", `Bearer ${user.token}`);
    expect(getAfter.status).toBe(404);
  });

  it("does not let another user fetch a task by id directly", async () => {
    const owner = await registerTestUser();
    const intruder = await registerTestUser();
    const project = await createProject(owner.token);
    const task = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Owner's task" });

    const res = await request(app)
      .get(`/api/tasks/${task.body.id}`)
      .set("Authorization", `Bearer ${intruder.token}`);
    expect(res.status).toBe(403);
  });
});

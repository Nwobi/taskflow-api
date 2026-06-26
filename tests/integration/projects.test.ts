import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../helpers";
import { registerTestUser } from "../helpers";

describe("Projects API", () => {
  it("requires authentication", async () => {
    const res = await request(app).get("/api/projects");
    expect(res.status).toBe(401);
  });

  it("creates and lists a project for the authenticated user", async () => {
    const user = await registerTestUser();

    const created = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "Portfolio Site", description: "Personal site rebuild" });

    expect(created.status).toBe(201);
    expect(created.body.name).toBe("Portfolio Site");

    const list = await request(app)
      .get("/api/projects")
      .set("Authorization", `Bearer ${user.token}`);

    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect(list.body.items).toHaveLength(1);
  });

  it("rejects an empty project name with 400", async () => {
    const user = await registerTestUser();

    const res = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "" });

    expect(res.status).toBe(400);
  });

  it("does not let one user see another user's projects", async () => {
    const owner = await registerTestUser();
    const intruder = await registerTestUser();

    const created = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ name: "Private Project" });

    const getAsIntruder = await request(app)
      .get(`/api/projects/${created.body.id}`)
      .set("Authorization", `Bearer ${intruder.token}`);

    expect(getAsIntruder.status).toBe(403);

    const listAsIntruder = await request(app)
      .get("/api/projects")
      .set("Authorization", `Bearer ${intruder.token}`);
    expect(listAsIntruder.body.total).toBe(0);
  });

  it("updates a project the user owns", async () => {
    const user = await registerTestUser();
    const created = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "Old Name" });

    const updated = await request(app)
      .patch(`/api/projects/${created.body.id}`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "New Name" });

    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe("New Name");
  });

  it("returns 404 when updating a project that does not exist", async () => {
    const user = await registerTestUser();
    const res = await request(app)
      .patch("/api/projects/999999")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "Doesn't matter" });

    expect(res.status).toBe(404);
  });

  it("deletes a project the user owns", async () => {
    const user = await registerTestUser();
    const created = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "Throwaway" });

    const deleted = await request(app)
      .delete(`/api/projects/${created.body.id}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(deleted.status).toBe(204);

    const getAfterDelete = await request(app)
      .get(`/api/projects/${created.body.id}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(getAfterDelete.status).toBe(404);
  });

  it("filters the project list by search term", async () => {
    const user = await registerTestUser();
    await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "Alpha Project" });
    await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ name: "Beta Project" });

    const res = await request(app)
      .get("/api/projects?search=Alpha")
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.body.total).toBe(1);
    expect(res.body.items[0].name).toBe("Alpha Project");
  });
});

import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../helpers";

describe("Auth API", () => {
  describe("POST /api/auth/register", () => {
    it("registers a new user and returns a token", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "alice@example.com", password: "password123", name: "Alice" });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeTypeOf("string");
      expect(res.body.user).toMatchObject({ email: "alice@example.com", name: "Alice" });
      expect(res.body.user.password_hash).toBeUndefined();
    });

    it("rejects a duplicate email with 409", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "bob@example.com", password: "password123", name: "Bob" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "bob@example.com", password: "anotherpassword", name: "Bob 2" });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe("CONFLICT");
    });

    it("rejects an invalid email with 400", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "not-an-email", password: "password123", name: "X" });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("BAD_REQUEST");
    });

    it("rejects a short password with 400", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "short@example.com", password: "123", name: "X" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("logs in with correct credentials", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "carol@example.com", password: "password123", name: "Carol" });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "carol@example.com", password: "password123" });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeTypeOf("string");
    });

    it("rejects a wrong password with 401", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "dave@example.com", password: "password123", name: "Dave" });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "dave@example.com", password: "wrongpassword" });

      expect(res.status).toBe(401);
    });

    it("rejects an unknown email with 401", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "ghost@example.com", password: "password123" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/auth/me", () => {
    it("returns the current user when authenticated", async () => {
      const reg = await request(app)
        .post("/api/auth/register")
        .send({ email: "erin@example.com", password: "password123", name: "Erin" });

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${reg.body.token}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe("erin@example.com");
    });

    it("rejects requests with no token", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
    });

    it("rejects requests with a malformed token", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer not-a-real-token");
      expect(res.status).toBe(401);
    });
  });
});

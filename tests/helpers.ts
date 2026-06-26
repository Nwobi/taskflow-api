import request from "supertest";
import { createApp } from "../src/app";

export const app = createApp();

export interface TestUser {
  token: string;
  userId: number;
  email: string;
}

let counter = 0;

export async function registerTestUser(
  overrides: Partial<{ email: string; password: string; name: string }> = {}
): Promise<TestUser> {
  counter += 1;
  const email = overrides.email ?? `user${counter}@example.com`;
  const password = overrides.password ?? "password123";
  const name = overrides.name ?? "Test User";

  const res = await request(app).post("/api/auth/register").send({ email, password, name });

  return { token: res.body.token, userId: res.body.user.id, email };
}

import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../../src/utils/password";

describe("password utils", () => {
  it("hashes a password to something other than the plain text", async () => {
    const hash = await hashPassword("secret123");
    expect(hash).not.toBe("secret123");
    expect(hash.length).toBeGreaterThan(20);
  });

  it("verifies a correct password against its hash", async () => {
    const hash = await hashPassword("secret123");
    expect(await verifyPassword("secret123", hash)).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("secret123");
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("produces a different hash each time (salted)", async () => {
    const hashA = await hashPassword("secret123");
    const hashB = await hashPassword("secret123");
    expect(hashA).not.toBe(hashB);
  });
});

import { describe, it, expect } from "vitest";
import { signToken, verifyToken } from "../../src/utils/jwt";

describe("jwt utils", () => {
  it("signs and verifies a round-trip payload", () => {
    const token = signToken({ sub: "42", email: "test@example.com" });
    const decoded = verifyToken(token);

    expect(decoded.sub).toBe("42");
    expect(decoded.email).toBe("test@example.com");
  });

  it("throws when verifying a tampered token", () => {
    const token = signToken({ sub: "42", email: "test@example.com" });
    const tampered = token.slice(0, -2) + "xx";

    expect(() => verifyToken(tampered)).toThrow();
  });

  it("throws when verifying garbage input", () => {
    expect(() => verifyToken("not.a.jwt")).toThrow();
  });
});

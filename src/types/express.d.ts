import type { AuthTokenPayload } from "../utils/jwt";

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
      validatedQuery?: Record<string, unknown>;
    }
  }
}

export {};

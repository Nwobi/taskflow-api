import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { ApiError } from "../utils/ApiError";

/**
 * Validates req.body / req.query against a zod schema shaped like
 * { body?, query? }. On success, replaces those fields on the request
 * with the parsed (and coerced) values. Path params are validated
 * separately via parseIdParam() since they don't need a full schema.
 */
export function validate(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      throw ApiError.badRequest("Validation failed", details);
    }

    const parsed = result.data as { body?: unknown; query?: Record<string, unknown> };
    if (parsed.body !== undefined) req.body = parsed.body;
    if (parsed.query !== undefined) req.validatedQuery = parsed.query;
    next();
  };
}

export function parseIdParam(value: string | string[] | undefined, paramName = "id"): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const id = Number(raw);
  if (!raw || !Number.isInteger(id) || id <= 0) {
    throw ApiError.badRequest(`Invalid ${paramName}: must be a positive integer`);
  }
  return id;
}

import type { Request, Response, NextFunction, RequestHandler } from "express";

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/**
 * Wraps an async route handler so thrown errors / rejected promises are
 * forwarded to next(err) instead of becoming unhandled rejections.
 * Express 5 does this automatically, but wrapping explicitly keeps the
 * behavior obvious and version-independent.
 */
export function asyncHandler(handler: AsyncRouteHandler): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

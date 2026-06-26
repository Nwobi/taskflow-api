import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import swaggerUi from "swagger-ui-express";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

import { authRouter } from "./modules/auth/auth.routes";
import { projectRouter } from "./modules/projects/project.routes";
import { taskDetailRouter } from "./modules/tasks/task.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { apiRateLimiter } from "./middleware/rateLimiter";
import { logger } from "./utils/logger";

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(pinoHttp({ logger, autoLogging: process.env.NODE_ENV !== "test" }));
  app.use(apiRateLimiter);

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", uptime: process.uptime() });
  });

  const openapiPath = path.join(__dirname, "..", "openapi.yaml");
  if (fs.existsSync(openapiPath)) {
    const openapiDocument = YAML.parse(fs.readFileSync(openapiPath, "utf-8"));
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));
  }

  app.use("/api/auth", authRouter);
  app.use("/api/projects", projectRouter);
  app.use("/api/tasks", taskDetailRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

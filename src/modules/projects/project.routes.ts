import { Router } from "express";
import { projectController } from "./project.controller";
import { createProjectSchema, updateProjectSchema, listProjectsSchema } from "./project.schema";
import { validate } from "../../middleware/validate";
import { requireAuth } from "../../middleware/auth";
import { taskRouter } from "../tasks/task.routes";

export const projectRouter = Router();

projectRouter.use(requireAuth);

projectRouter.post("/", validate(createProjectSchema), projectController.create);
projectRouter.get("/", validate(listProjectsSchema), projectController.list);
projectRouter.get("/:id", projectController.getOne);
projectRouter.patch("/:id", validate(updateProjectSchema), projectController.update);
projectRouter.delete("/:id", projectController.remove);

// Nested resource: /api/projects/:projectId/tasks
projectRouter.use("/:projectId/tasks", taskRouter);

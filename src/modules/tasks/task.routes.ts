import { Router } from "express";
import { taskController } from "./task.controller";
import { createTaskSchema, updateTaskSchema, listTasksSchema } from "./task.schema";
import { validate } from "../../middleware/validate";
import { requireAuth } from "../../middleware/auth";

// Mounted at /api/projects/:projectId/tasks — needs mergeParams to see projectId.
export const taskRouter = Router({ mergeParams: true });
taskRouter.post("/", validate(createTaskSchema), taskController.create);
taskRouter.get("/", validate(listTasksSchema), taskController.list);

// Mounted at /api/tasks — direct access by task id.
export const taskDetailRouter = Router();
taskDetailRouter.use(requireAuth);
taskDetailRouter.get("/:id", taskController.getOne);
taskDetailRouter.patch("/:id", validate(updateTaskSchema), taskController.update);
taskDetailRouter.delete("/:id", taskController.remove);

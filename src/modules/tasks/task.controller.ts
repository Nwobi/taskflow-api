import type { Request, Response } from "express";
import { taskService } from "./task.service";
import { parseIdParam } from "../../middleware/validate";
import type { ListTasksQuery } from "./task.schema";

function userId(req: Request): number {
  return Number(req.user!.sub);
}

export const taskController = {
  create(req: Request, res: Response): void {
    const projectId = parseIdParam(req.params.projectId!, "projectId");
    const task = taskService.create(userId(req), projectId, req.body);
    res.status(201).json(task);
  },

  list(req: Request, res: Response): void {
    const projectId = parseIdParam(req.params.projectId!, "projectId");
    const result = taskService.list(
      userId(req),
      projectId,
      req.validatedQuery as unknown as ListTasksQuery
    );
    res.status(200).json(result);
  },

  getOne(req: Request, res: Response): void {
    const id = parseIdParam(req.params.id!);
    const task = taskService.getOwned(userId(req), id);
    res.status(200).json(task);
  },

  update(req: Request, res: Response): void {
    const id = parseIdParam(req.params.id!);
    const task = taskService.update(userId(req), id, req.body);
    res.status(200).json(task);
  },

  remove(req: Request, res: Response): void {
    const id = parseIdParam(req.params.id!);
    taskService.remove(userId(req), id);
    res.status(204).send();
  },
};

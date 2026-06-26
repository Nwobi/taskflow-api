import type { Request, Response } from "express";
import { projectService } from "./project.service";
import { parseIdParam } from "../../middleware/validate";
import type { ListProjectsQuery } from "./project.schema";

function userId(req: Request): number {
  return Number(req.user!.sub);
}

export const projectController = {
  create(req: Request, res: Response): void {
    const project = projectService.create(userId(req), req.body);
    res.status(201).json(project);
  },

  list(req: Request, res: Response): void {
    const result = projectService.list(
      userId(req),
      req.validatedQuery as unknown as ListProjectsQuery
    );
    res.status(200).json(result);
  },

  getOne(req: Request, res: Response): void {
    const id = parseIdParam(req.params.id!);
    const project = projectService.getOwned(userId(req), id);
    res.status(200).json(project);
  },

  update(req: Request, res: Response): void {
    const id = parseIdParam(req.params.id!);
    const project = projectService.update(userId(req), id, req.body);
    res.status(200).json(project);
  },

  remove(req: Request, res: Response): void {
    const id = parseIdParam(req.params.id!);
    projectService.remove(userId(req), id);
    res.status(204).send();
  },
};

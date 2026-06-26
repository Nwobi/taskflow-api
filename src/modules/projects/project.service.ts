import { projectRepository, type ProjectRow } from "./project.repository";
import { ApiError } from "../../utils/ApiError";
import type { CreateProjectInput, UpdateProjectInput, ListProjectsQuery } from "./project.schema";

function assertOwnership(project: ProjectRow | undefined, userId: number): ProjectRow {
  if (!project) {
    throw ApiError.notFound("Project not found");
  }
  if (project.owner_id !== userId) {
    throw ApiError.forbidden("You do not own this project");
  }
  return project;
}

export const projectService = {
  create(userId: number, input: CreateProjectInput): ProjectRow {
    return projectRepository.create(userId, input.name, input.description ?? null);
  },

  list(userId: number, query: ListProjectsQuery) {
    return projectRepository.list({
      ownerId: userId,
      search: query.search,
      page: query.page,
      pageSize: query.pageSize,
    });
  },

  getOwned(userId: number, projectId: number): ProjectRow {
    return assertOwnership(projectRepository.findById(projectId), userId);
  },

  update(userId: number, projectId: number, input: UpdateProjectInput): ProjectRow {
    assertOwnership(projectRepository.findById(projectId), userId);
    return projectRepository.update(projectId, input)!;
  },

  remove(userId: number, projectId: number): void {
    assertOwnership(projectRepository.findById(projectId), userId);
    projectRepository.delete(projectId);
  },
};

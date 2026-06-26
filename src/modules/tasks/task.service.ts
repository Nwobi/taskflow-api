import { taskRepository, type TaskRow } from "./task.repository";
import { projectRepository } from "../projects/project.repository";
import { ApiError } from "../../utils/ApiError";
import type { CreateTaskInput, UpdateTaskInput, ListTasksQuery } from "./task.schema";

function assertProjectOwnership(userId: number, projectId: number): void {
  const project = projectRepository.findById(projectId);
  if (!project) {
    throw ApiError.notFound("Project not found");
  }
  if (project.owner_id !== userId) {
    throw ApiError.forbidden("You do not own this project");
  }
}

function assertTaskOwnership(userId: number, task: TaskRow | undefined): TaskRow {
  if (!task) {
    throw ApiError.notFound("Task not found");
  }
  assertProjectOwnership(userId, task.project_id);
  return task;
}

export const taskService = {
  create(userId: number, projectId: number, input: CreateTaskInput): TaskRow {
    assertProjectOwnership(userId, projectId);
    return taskRepository.create({
      projectId,
      title: input.title,
      description: input.description ?? null,
      priority: input.priority,
      dueDate: input.dueDate || null,
    });
  },

  list(userId: number, projectId: number, query: ListTasksQuery) {
    assertProjectOwnership(userId, projectId);
    return taskRepository.list({
      projectId,
      status: query.status,
      priority: query.priority,
      page: query.page,
      pageSize: query.pageSize,
    });
  },

  getOwned(userId: number, taskId: number): TaskRow {
    return assertTaskOwnership(userId, taskRepository.findById(taskId));
  },

  update(userId: number, taskId: number, input: UpdateTaskInput): TaskRow {
    assertTaskOwnership(userId, taskRepository.findById(taskId));
    return taskRepository.update(taskId, {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      due_date: input.dueDate,
    })!;
  },

  remove(userId: number, taskId: number): void {
    assertTaskOwnership(userId, taskRepository.findById(taskId));
    taskRepository.delete(taskId);
  },
};

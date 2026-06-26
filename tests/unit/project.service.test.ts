import { describe, it, expect, beforeEach } from "vitest";
import { projectService } from "../../src/modules/projects/project.service";
import { ApiError } from "../../src/utils/ApiError";
import { userRepository } from "../../src/modules/users/user.repository";

let user1Id: number;
let user2Id: number;

beforeEach(() => {
  user1Id = userRepository.create("owner1@example.com", "hash", "Owner One").id;
  user2Id = userRepository.create("owner2@example.com", "hash", "Owner Two").id;
});

describe("projectService", () => {
  it("creates a project owned by the given user", () => {
    const project = projectService.create(user1Id, { name: "My Project" });
    expect(project.owner_id).toBe(user1Id);
    expect(project.name).toBe("My Project");
  });

  it("getOwned returns the project when the user owns it", () => {
    const created = projectService.create(user1Id, { name: "Mine" });
    const fetched = projectService.getOwned(user1Id, created.id);
    expect(fetched.id).toBe(created.id);
  });

  it("getOwned throws a 403 ApiError when another user requests it", () => {
    const created = projectService.create(user1Id, { name: "Mine" });

    try {
      projectService.getOwned(user2Id, created.id);
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).statusCode).toBe(403);
    }
  });

  it("getOwned throws a 404 ApiError for a non-existent project", () => {
    try {
      projectService.getOwned(user1Id, 999999);
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).statusCode).toBe(404);
    }
  });

  it("list only returns projects for the given owner", () => {
    projectService.create(user1Id, { name: "Owner1 A" });
    projectService.create(user1Id, { name: "Owner1 B" });
    projectService.create(user2Id, { name: "Owner2 A" });

    const result = projectService.list(user1Id, { page: 1, pageSize: 20 });
    expect(result.total).toBe(2);
  });
});

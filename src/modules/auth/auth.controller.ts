import type { Request, Response } from "express";
import { authService } from "./auth.service";
import { userRepository } from "../users/user.repository";
import { ApiError } from "../../utils/ApiError";

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  },

  async login(req: Request, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  },

  me(req: Request, res: Response): void {
    const userId = Number(req.user!.sub);
    const user = userRepository.findById(userId);
    if (!user) {
      throw ApiError.notFound("User no longer exists");
    }
    res.status(200).json({ id: user.id, email: user.email, name: user.name });
  },
};

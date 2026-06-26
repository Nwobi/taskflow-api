import { userRepository } from "../users/user.repository";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signToken } from "../../utils/jwt";
import { ApiError } from "../../utils/ApiError";
import type { RegisterInput, LoginInput } from "./auth.schema";

export interface AuthResult {
  token: string;
  user: { id: number; email: string; name: string };
}

export const authService = {
  async register({ email, password, name }: RegisterInput): Promise<AuthResult> {
    const existing = userRepository.findByEmail(email);
    if (existing) {
      throw ApiError.conflict("An account with this email already exists");
    }

    const passwordHash = await hashPassword(password);
    const user = userRepository.create(email, passwordHash, name);
    const token = signToken({ sub: String(user.id), email: user.email });

    return { token, user: { id: user.id, email: user.email, name: user.name } };
  },

  async login({ email, password }: LoginInput): Promise<AuthResult> {
    const user = userRepository.findByEmail(email);
    if (!user) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const token = signToken({ sub: String(user.id), email: user.email });
    return { token, user: { id: user.id, email: user.email, name: user.name } };
  },
};

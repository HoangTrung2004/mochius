import { compare } from "bcryptjs";
import { createSessionToken } from "@/lib/auth";
import { UserRepository } from "@/repositories/user.repository";
import type { AuthUser } from "@/types/entities";
import { loginSchema, type LoginInput } from "@/validations/auth";

export class AuthService {
  constructor(private readonly userRepository = new UserRepository()) {}

  async login(input: LoginInput) {
    const data = loginSchema.parse(input);
    const user = await this.userRepository.findByEmail(data.email.toLowerCase());

    if (!user || !user.isActive) {
      throw new Error("Email hoặc mật khẩu không đúng");
    }

    const isPasswordValid = await compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error("Email hoặc mật khẩu không đúng");
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };

    return {
      user: authUser,
      token: await createSessionToken(authUser)
    };
  }
}

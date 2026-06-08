import { prisma } from "@/lib/prisma";
import type { DbClient } from "@/repositories/client";

export class UserRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findByEmail(email: string) {
    return this.db.user.findUnique({
      where: { email }
    });
  }
}

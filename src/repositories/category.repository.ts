import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { DbClient } from "@/repositories/client";

export class CategoryRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findMany(search?: string) {
    const where: Prisma.CategoryWhereInput | undefined = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { slug: { contains: search, mode: "insensitive" } }
          ]
        }
      : undefined;

    return this.db.category.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });
  }

  findById(id: string) {
    return this.db.category.findUnique({ where: { id } });
  }

  create(data: Prisma.CategoryCreateInput) {
    return this.db.category.create({ data });
  }

  update(id: string, data: Prisma.CategoryUpdateInput) {
    return this.db.category.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.db.category.delete({ where: { id } });
  }
}

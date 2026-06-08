import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { DbClient } from "@/repositories/client";

export class SupplierRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findMany(search?: string) {
    const where: Prisma.SupplierWhereInput | undefined = search
      ? {
          OR: [
            { code: { contains: search, mode: "insensitive" } },
            { name: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } }
          ]
        }
      : undefined;

    return this.db.supplier.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });
  }

  findById(id: string) {
    return this.db.supplier.findUnique({ where: { id } });
  }

  create(data: Prisma.SupplierCreateInput) {
    return this.db.supplier.create({ data });
  }

  update(id: string, data: Prisma.SupplierUpdateInput) {
    return this.db.supplier.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.db.supplier.delete({ where: { id } });
  }
}

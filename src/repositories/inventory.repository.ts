import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { DbClient } from "@/repositories/client";

const inventoryLogInclude = {
  product: true
} satisfies Prisma.InventoryLogInclude;

export type InventoryLogRecord = Prisma.InventoryLogGetPayload<{ include: typeof inventoryLogInclude }>;

export class InventoryRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findMany(filters: { productId?: string; from?: Date; to?: Date } = {}) {
    const where: Prisma.InventoryLogWhereInput = {};

    if (filters.productId) {
      where.productId = filters.productId;
    }

    if (filters.from || filters.to) {
      where.createdAt = {
        gte: filters.from,
        lte: filters.to
      };
    }

    return this.db.inventoryLog.findMany({
      where,
      include: inventoryLogInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  create(data: Prisma.InventoryLogUncheckedCreateInput) {
    return this.db.inventoryLog.create({ data });
  }
}

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { OrderSource, OrderStatus } from "@/types/entities";
import type { DbClient } from "@/repositories/client";

const orderInclude = {
  items: {
    include: {
      product: true
    }
  }
} satisfies Prisma.OrderInclude;

export type OrderRecord = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export class OrderRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findMany(filters: { source?: OrderSource; status?: OrderStatus; from?: Date; to?: Date } = {}) {
    const where: Prisma.OrderWhereInput = {};

    if (filters.source) {
      where.orderSource = filters.source;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.from || filters.to) {
      where.createdAt = {
        gte: filters.from,
        lte: filters.to
      };
    }

    return this.db.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  create(data: Prisma.OrderUncheckedCreateInput) {
    return this.db.order.create({
      data,
      include: orderInclude
    });
  }
}

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { DbClient } from "@/repositories/client";

const stockImportInclude = {
  supplier: true,
  items: {
    include: {
      product: true
    }
  }
} satisfies Prisma.StockImportInclude;

export type StockImportRecord = Prisma.StockImportGetPayload<{ include: typeof stockImportInclude }>;

export class StockImportRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findMany(filters: { from?: Date; to?: Date; supplierId?: string } = {}) {
    const where: Prisma.StockImportWhereInput = {};

    if (filters.supplierId) {
      where.supplierId = filters.supplierId;
    }

    if (filters.from || filters.to) {
      where.importDate = {
        gte: filters.from,
        lte: filters.to
      };
    }

    return this.db.stockImport.findMany({
      where,
      include: stockImportInclude,
      orderBy: { importDate: "desc" }
    });
  }

  create(data: Prisma.StockImportUncheckedCreateInput) {
    return this.db.stockImport.create({
      data,
      include: stockImportInclude
    });
  }
}

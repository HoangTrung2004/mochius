import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProductStatus } from "@/types/entities";
import type { DbClient } from "@/repositories/client";

export const productInclude = {
  category: true,
  images: {
    orderBy: [{ isMain: "desc" }, { createdAt: "asc" }]
  }
} satisfies Prisma.ProductInclude;

export type ProductRecord = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export class ProductRepository {
  constructor(private readonly db: DbClient = prisma) {}

  findMany(filters: { search?: string; categoryId?: string; status?: ProductStatus } = {}) {
    const and: Prisma.ProductWhereInput[] = [];

    if (filters.search) {
      and.push({
        OR: [
          { sku: { contains: filters.search, mode: "insensitive" } },
          { barcode: { contains: filters.search, mode: "insensitive" } },
          { name: { contains: filters.search, mode: "insensitive" } }
        ]
      });
    }

    if (filters.categoryId) {
      and.push({ categoryId: filters.categoryId });
    }

    if (filters.status) {
      and.push({ status: filters.status });
    }

    return this.db.product.findMany({
      where: and.length ? { AND: and } : undefined,
      include: productInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  findById(id: string) {
    return this.db.product.findUnique({
      where: { id },
      include: productInclude
    });
  }

  create(data: Prisma.ProductUncheckedCreateInput) {
    return this.db.product.create({
      data,
      include: productInclude
    });
  }

  update(id: string, data: Prisma.ProductUncheckedUpdateInput) {
    return this.db.product.update({
      where: { id },
      data,
      include: productInclude
    });
  }

  delete(id: string) {
    return this.db.product.delete({ where: { id } });
  }

  addImages(productId: string, images: Array<{ url: string; fileName: string; isMain: boolean }>) {
    return this.db.productImage.createMany({
      data: images.map((image) => ({ ...image, productId }))
    });
  }

  findImage(id: string) {
    return this.db.productImage.findUnique({ where: { id } });
  }

  setAllImagesAsSecondary(productId: string) {
    return this.db.productImage.updateMany({
      where: { productId },
      data: { isMain: false }
    });
  }

  setMainImage(id: string) {
    return this.db.productImage.update({
      where: { id },
      data: { isMain: true }
    });
  }

  deleteImage(id: string) {
    return this.db.productImage.delete({ where: { id } });
  }
}

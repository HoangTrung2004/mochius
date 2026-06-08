import { prisma } from "@/lib/prisma";
import { deleteProductImageFile, saveProductImage } from "@/lib/upload";
import { InventoryRepository } from "@/repositories/inventory.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { productToDto } from "@/services/mappers";
import type { ProductStatus } from "@/types/entities";
import { productSchema, type ProductInput } from "@/validations/product";

function makeProductDatePart(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("");
}

export class ProductService {
  constructor(private readonly productRepository = new ProductRepository()) {}

  async list(filters: { search?: string; categoryId?: string; status?: ProductStatus } = {}) {
    const products = await this.productRepository.findMany(filters);
    return products.map(productToDto);
  }

  async getById(id: string) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new Error("Không tìm thấy sản phẩm");
    }
    return productToDto(product);
  }

  async create(input: ProductInput) {
    const data = productSchema.parse(input);
    const codes = await this.generateProductCodes();

    const product = await prisma.$transaction(async (tx) => {
      const productRepository = new ProductRepository(tx);
      const inventoryRepository = new InventoryRepository(tx);

      const createdProduct = await productRepository.create({
        sku: data.sku ?? codes.sku,
        barcode: data.barcode ?? codes.barcode,
        name: data.name,
        description: data.description ?? null,
        categoryId: data.categoryId ?? null,
        costPrice: data.costPrice,
        sellingPrice: data.sellingPrice,
        stock: data.stock,
        minStock: data.minStock,
        status: data.status
      });

      if (createdProduct.stock > 0) {
        await inventoryRepository.create({
          productId: createdProduct.id,
          type: "ADJUSTMENT",
          quantity: createdProduct.stock,
          beforeStock: 0,
          afterStock: createdProduct.stock,
          note: "Tạo sản phẩm với tồn kho ban đầu"
        });
      }

      return createdProduct;
    });

    return productToDto(product);
  }

  async update(id: string, input: ProductInput) {
    const data = productSchema.parse(input);

    const product = await prisma.$transaction(async (tx) => {
      const productRepository = new ProductRepository(tx);
      const inventoryRepository = new InventoryRepository(tx);
      const currentProduct = await productRepository.findById(id);

      if (!currentProduct) {
        throw new Error("Không tìm thấy sản phẩm");
      }

      const updatedProduct = await productRepository.update(id, {
        ...(data.sku ? { sku: data.sku } : {}),
        ...(data.barcode ? { barcode: data.barcode } : {}),
        name: data.name,
        description: data.description ?? null,
        categoryId: data.categoryId ?? null,
        costPrice: data.costPrice,
        sellingPrice: data.sellingPrice,
        stock: data.stock,
        minStock: data.minStock,
        status: data.status
      });

      if (currentProduct.stock !== data.stock) {
        await inventoryRepository.create({
          productId: id,
          type: "ADJUSTMENT",
          quantity: data.stock - currentProduct.stock,
          beforeStock: currentProduct.stock,
          afterStock: data.stock,
          note: "Điều chỉnh tồn từ form sản phẩm"
        });
      }

      return updatedProduct;
    });

    return productToDto(product);
  }

  private async generateProductCodes() {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 900 + 100);
      const sku = `MC-${makeProductDatePart()}-${String(timestamp).slice(-6)}${random}`;
      const barcode = `${timestamp}${random}`;

      const existingProduct = await prisma.product.findFirst({
        where: {
          OR: [{ sku }, { barcode }]
        },
        select: { id: true }
      });

      if (!existingProduct) {
        return { sku, barcode };
      }
    }

    throw new Error("Khong the tao SKU/Barcode tu dong, vui long thu lai");
  }

  async delete(id: string) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new Error("Không tìm thấy sản phẩm");
    }

    await this.productRepository.delete(id);
    await Promise.all(product.images.map((image) => deleteProductImageFile(image.fileName)));
  }

  async uploadImages(productId: string, files: File[], mainIndex?: number) {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error("Không tìm thấy sản phẩm");
    }

    const savedFiles = await Promise.all(files.map((file) => saveProductImage(file)));
    const shouldPromoteFirstImage = product.images.length === 0 && mainIndex === undefined;

    try {
      await prisma.$transaction(async (tx) => {
        const repository = new ProductRepository(tx);
        const hasNewMain = mainIndex !== undefined || shouldPromoteFirstImage;

        if (hasNewMain) {
          await repository.setAllImagesAsSecondary(productId);
        }

        await repository.addImages(
          productId,
          savedFiles.map((file, index) => ({
            ...file,
            isMain: shouldPromoteFirstImage ? index === 0 : index === mainIndex
          }))
        );
      });
    } catch (error) {
      await Promise.all(savedFiles.map((file) => deleteProductImageFile(file.fileName)));
      throw error;
    }

    return this.getById(productId);
  }

  async setMainImage(imageId: string) {
    const image = await this.productRepository.findImage(imageId);
    if (!image) {
      throw new Error("Không tìm thấy ảnh");
    }

    await prisma.$transaction(async (tx) => {
      const repository = new ProductRepository(tx);
      await repository.setAllImagesAsSecondary(image.productId);
      await repository.setMainImage(imageId);
    });

    return this.getById(image.productId);
  }

  async deleteImage(imageId: string) {
    const image = await this.productRepository.findImage(imageId);
    if (!image) {
      throw new Error("Không tìm thấy ảnh");
    }

    await prisma.$transaction(async (tx) => {
      const repository = new ProductRepository(tx);
      await repository.deleteImage(imageId);

      if (image.isMain) {
        const nextImage = await tx.productImage.findFirst({
          where: { productId: image.productId },
          orderBy: { createdAt: "asc" }
        });

        if (nextImage) {
          await repository.setMainImage(nextImage.id);
        }
      }
    });

    await deleteProductImageFile(image.fileName);
    return this.getById(image.productId);
  }
}

import type { Category, Supplier } from "@prisma/client";
import type { InventoryLogRecord } from "@/repositories/inventory.repository";
import type { OrderRecord } from "@/repositories/order.repository";
import type { ProductRecord } from "@/repositories/product.repository";
import type { StockImportRecord } from "@/repositories/stock-import.repository";
import type {
  CategoryDto,
  InventoryLogDto,
  OrderDto,
  ProductDto,
  ProductImageDto,
  SupplierDto,
  StockImportDto
} from "@/types/entities";

const iso = (value: Date) => value.toISOString();

export function categoryToDto(category: Category): CategoryDto {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    createdAt: iso(category.createdAt),
    updatedAt: iso(category.updatedAt)
  };
}

export function supplierToDto(supplier: Supplier): SupplierDto {
  return {
    id: supplier.id,
    code: supplier.code,
    name: supplier.name,
    phone: supplier.phone,
    email: supplier.email,
    address: supplier.address,
    note: supplier.note,
    createdAt: iso(supplier.createdAt),
    updatedAt: iso(supplier.updatedAt)
  };
}

function productImageToDto(image: ProductRecord["images"][number]): ProductImageDto {
  return {
    id: image.id,
    productId: image.productId,
    url: image.url,
    fileName: image.fileName,
    isMain: image.isMain,
    createdAt: iso(image.createdAt)
  };
}

export function productToDto(product: ProductRecord): ProductDto {
  const images = product.images.map(productImageToDto);
  const mainImage = images.find((image) => image.isMain) ?? images[0];

  return {
    id: product.id,
    sku: product.sku,
    barcode: product.barcode,
    name: product.name,
    description: product.description,
    categoryId: product.categoryId,
    categoryName: product.category?.name ?? null,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
    stock: product.stock,
    minStock: product.minStock,
    status: product.status,
    images,
    mainImageUrl: mainImage?.url ?? null,
    createdAt: iso(product.createdAt),
    updatedAt: iso(product.updatedAt)
  };
}

export function stockImportToDto(stockImport: StockImportRecord): StockImportDto {
  return {
    id: stockImport.id,
    code: stockImport.code,
    supplierId: stockImport.supplierId,
    supplierName: stockImport.supplier.name,
    totalAmount: Number(stockImport.totalAmount),
    importDate: iso(stockImport.importDate),
    note: stockImport.note,
    items: stockImport.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      total: Number(item.total)
    })),
    createdAt: iso(stockImport.createdAt),
    updatedAt: iso(stockImport.updatedAt)
  };
}

export function orderToDto(order: OrderRecord): OrderDto {
  return {
    id: order.id,
    orderCode: order.orderCode,
    orderSource: order.orderSource,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerAddress: order.customerAddress,
    totalAmount: Number(order.totalAmount),
    shippingFee: Number(order.shippingFee),
    platformFee: Number(order.platformFee),
    status: order.status,
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      total: Number(item.total)
    })),
    createdAt: iso(order.createdAt),
    updatedAt: iso(order.updatedAt)
  };
}

export function inventoryLogToDto(log: InventoryLogRecord): InventoryLogDto {
  return {
    id: log.id,
    productId: log.productId,
    productName: log.product.name,
    sku: log.product.sku,
    type: log.type,
    quantity: log.quantity,
    beforeStock: log.beforeStock,
    afterStock: log.afterStock,
    note: log.note,
    createdAt: iso(log.createdAt)
  };
}

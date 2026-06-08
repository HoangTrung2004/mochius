export type UserRole = "ADMIN" | "STAFF";
export type ProductStatus = "ACTIVE" | "INACTIVE";
export type OrderSource = "OFFLINE" | "TIKTOK";
export type OrderStatus = "NEW" | "PROCESSING" | "COMPLETED" | "CANCELLED";
export type InventoryLogType = "IMPORT" | "EXPORT" | "ADJUSTMENT";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierDto {
  id: string;
  code: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImageDto {
  id: string;
  productId: string;
  url: string;
  fileName: string;
  isMain: boolean;
  createdAt: string;
}

export interface ProductDto {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  categoryId: string | null;
  categoryName: string | null;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  status: ProductStatus;
  images: ProductImageDto[];
  mainImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StockImportItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface StockImportDto {
  id: string;
  code: string;
  supplierId: string;
  supplierName: string;
  totalAmount: number;
  importDate: string;
  note: string | null;
  items: StockImportItemDto[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface OrderDto {
  id: string;
  orderCode: string;
  orderSource: OrderSource;
  customerName: string | null;
  customerPhone: string | null;
  customerAddress: string | null;
  totalAmount: number;
  shippingFee: number;
  platformFee: number;
  status: OrderStatus;
  items: OrderItemDto[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryLogDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: InventoryLogType;
  quantity: number;
  beforeStock: number;
  afterStock: number;
  note: string | null;
  createdAt: string;
}

export interface DashboardDto {
  totalProducts: number;
  totalStock: number;
  totalOrders: number;
  monthlyRevenue: number;
  lowStockProducts: ProductDto[];
  todayOrders: OrderDto[];
}

export interface InventoryReportRow {
  productId: string;
  sku: string;
  name: string;
  categoryName: string | null;
  stock: number;
  minStock: number;
  stockValue: number;
}

export interface ImportReportRow {
  id: string;
  code: string;
  supplierName: string;
  importDate: string;
  totalAmount: number;
  itemCount: number;
}

export interface OrderReportRow {
  id: string;
  orderCode: string;
  orderSource: OrderSource;
  status: OrderStatus;
  createdAt: string;
  totalAmount: number;
}

export interface RevenueReportRow {
  month: string;
  revenue: number;
  orders: number;
}

export interface TopSellingProductRow {
  productId: string;
  sku: string;
  name: string;
  quantitySold: number;
  revenue: number;
}

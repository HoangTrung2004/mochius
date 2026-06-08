import { prisma } from "@/lib/prisma";
import type {
  ImportReportRow,
  InventoryReportRow,
  OrderReportRow,
  RevenueReportRow,
  TopSellingProductRow
} from "@/types/entities";

export class ReportService {
  async inventoryReport(): Promise<InventoryReportRow[]> {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { name: "asc" }
    });

    return products.map((product) => ({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      categoryName: product.category?.name ?? null,
      stock: product.stock,
      minStock: product.minStock,
      stockValue: product.stock * Number(product.costPrice)
    }));
  }

  async importReport(): Promise<ImportReportRow[]> {
    const stockImports = await prisma.stockImport.findMany({
      include: {
        supplier: true,
        items: true
      },
      orderBy: { importDate: "desc" }
    });

    return stockImports.map((item) => ({
      id: item.id,
      code: item.code,
      supplierName: item.supplier.name,
      importDate: item.importDate.toISOString(),
      totalAmount: Number(item.totalAmount),
      itemCount: item.items.length
    }));
  }

  async orderReport(): Promise<OrderReportRow[]> {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" }
    });

    return orders.map((order) => ({
      id: order.id,
      orderCode: order.orderCode,
      orderSource: order.orderSource,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      totalAmount: Number(order.totalAmount)
    }));
  }

  async revenueReport(): Promise<RevenueReportRow[]> {
    const from = new Date();
    from.setMonth(from.getMonth() - 11);
    from.setDate(1);
    from.setHours(0, 0, 0, 0);

    const orders = await prisma.order.findMany({
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: from }
      }
    });

    const map = new Map<string, RevenueReportRow>();
    orders.forEach((order) => {
      const month = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, "0")}`;
      const current = map.get(month) ?? { month, revenue: 0, orders: 0 };
      current.revenue += Number(order.totalAmount);
      current.orders += 1;
      map.set(month, current);
    });

    return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
  }

  async topSellingProducts(): Promise<TopSellingProductRow[]> {
    const orderItems = await prisma.orderItem.findMany({
      where: {
        order: {
          status: { not: "CANCELLED" }
        }
      },
      include: {
        product: true
      }
    });

    const map = new Map<string, TopSellingProductRow>();
    orderItems.forEach((item) => {
      const current =
        map.get(item.productId) ??
        ({
          productId: item.productId,
          sku: item.product.sku,
          name: item.product.name,
          quantitySold: 0,
          revenue: 0
        } satisfies TopSellingProductRow);

      current.quantitySold += item.quantity;
      current.revenue += Number(item.total);
      map.set(item.productId, current);
    });

    return [...map.values()]
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 10);
  }
}

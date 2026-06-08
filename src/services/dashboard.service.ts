import { endOfDay, startOfDay, startOfMonth } from "@/services/date-range";
import { prisma } from "@/lib/prisma";
import { orderToDto, productToDto } from "@/services/mappers";
import { productInclude } from "@/repositories/product.repository";

export class DashboardService {
  async getDashboard() {
    const now = new Date();
    const [totalProducts, totalStock, totalOrders, monthlyRevenue, lowStockProducts, todayOrders] =
      await Promise.all([
        prisma.product.count(),
        prisma.product.aggregate({ _sum: { stock: true } }),
        prisma.order.count(),
        prisma.order.aggregate({
          where: {
            status: { not: "CANCELLED" },
            createdAt: { gte: startOfMonth(now) }
          },
          _sum: { totalAmount: true }
        }),
        prisma.product.findMany({
          where: {
            stock: {
              lte: prisma.product.fields.minStock
            }
          },
          include: productInclude,
          take: 8,
          orderBy: { stock: "asc" }
        }),
        prisma.order.findMany({
          where: {
            createdAt: {
              gte: startOfDay(now),
              lte: endOfDay(now)
            }
          },
          include: {
            items: {
              include: { product: true }
            }
          },
          orderBy: { createdAt: "desc" },
          take: 8
        })
      ]);

    return {
      totalProducts,
      totalStock: totalStock._sum.stock ?? 0,
      totalOrders,
      monthlyRevenue: Number(monthlyRevenue._sum.totalAmount ?? 0),
      lowStockProducts: lowStockProducts.map(productToDto),
      todayOrders: todayOrders.map(orderToDto)
    };
  }
}

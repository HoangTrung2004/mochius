import { prisma } from "@/lib/prisma";
import { InventoryRepository } from "@/repositories/inventory.repository";
import { OrderRepository } from "@/repositories/order.repository";
import { orderToDto } from "@/services/mappers";
import type { OrderSource, OrderStatus } from "@/types/entities";
import { orderSchema, type OrderInput } from "@/validations/order";

export class OrderService {
  constructor(private readonly orderRepository = new OrderRepository()) {}

  async list(filters: { source?: OrderSource; status?: OrderStatus; from?: Date; to?: Date } = {}) {
    const orders = await this.orderRepository.findMany(filters);
    return orders.map(orderToDto);
  }

  async create(input: OrderInput) {
    const data = orderSchema.parse(input);

    const order = await prisma.$transaction(async (tx) => {
      const orderRepository = new OrderRepository(tx);
      const inventoryRepository = new InventoryRepository(tx);

      const pricedItems = [];

      for (const item of data.items) {
        const product = await tx.product.findUniqueOrThrow({
          where: { id: item.productId }
        });

        if (product.stock < item.quantity) {
          throw new Error(`San pham ${product.name} khong du ton kho`);
        }

        const unitPrice =
          data.orderSource === "OFFLINE" || !item.unitPrice
            ? Number(product.sellingPrice)
            : Number(item.unitPrice);

        pricedItems.push({
          productId: item.productId,
          productName: product.name,
          quantity: item.quantity,
          unitPrice,
          total: item.quantity * unitPrice
        });
      }

      const itemTotal = pricedItems.reduce((sum, item) => sum + item.total, 0);
      const shippingFee = data.orderSource === "OFFLINE" ? 0 : data.shippingFee;
      const platformFee = data.orderSource === "OFFLINE" ? 0 : data.platformFee;
      const totalAmount = itemTotal + shippingFee - platformFee;

      const createdOrder = await orderRepository.create({
        orderCode: data.orderCode,
        orderSource: data.orderSource,
        customerName: data.customerName ?? null,
        customerPhone: data.customerPhone ?? null,
        customerAddress: data.customerAddress ?? null,
        shippingFee,
        platformFee,
        status: data.status,
        totalAmount,
        items: {
          create: pricedItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total
          }))
        }
      });

      for (const item of pricedItems) {
        const product = await tx.product.findUniqueOrThrow({
          where: { id: item.productId }
        });
        const beforeStock = product.stock;
        const afterStock = beforeStock - item.quantity;

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: afterStock }
        });

        await inventoryRepository.create({
          productId: item.productId,
          type: "EXPORT",
          quantity: item.quantity,
          beforeStock,
          afterStock,
          note: `Xuat kho don ${data.orderCode}`
        });
      }

      return createdOrder;
    });

    return orderToDto(order);
  }
}

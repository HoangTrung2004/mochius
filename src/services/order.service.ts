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
    const itemTotal = data.items.reduce(
      (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice),
      0
    );
    const totalAmount = itemTotal + data.shippingFee - data.platformFee;

    const order = await prisma.$transaction(async (tx) => {
      const orderRepository = new OrderRepository(tx);
      const inventoryRepository = new InventoryRepository(tx);

      for (const item of data.items) {
        const product = await tx.product.findUniqueOrThrow({
          where: { id: item.productId }
        });

        if (product.stock < item.quantity) {
          throw new Error(`Sản phẩm ${product.name} không đủ tồn kho`);
        }
      }

      const createdOrder = await orderRepository.create({
        orderCode: data.orderCode,
        orderSource: data.orderSource,
        customerName: data.customerName ?? null,
        customerPhone: data.customerPhone ?? null,
        customerAddress: data.customerAddress ?? null,
        shippingFee: data.shippingFee,
        platformFee: data.platformFee,
        status: data.status,
        totalAmount,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.quantity * item.unitPrice
          }))
        }
      });

      for (const item of data.items) {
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
          note: `Xuất kho đơn ${data.orderCode}`
        });
      }

      return createdOrder;
    });

    return orderToDto(order);
  }
}

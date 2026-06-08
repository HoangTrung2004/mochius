import { prisma } from "@/lib/prisma";
import { InventoryRepository } from "@/repositories/inventory.repository";
import { StockImportRepository } from "@/repositories/stock-import.repository";
import { stockImportToDto } from "@/services/mappers";
import { stockImportSchema, type StockImportInput } from "@/validations/stock-import";

export class StockImportService {
  constructor(private readonly stockImportRepository = new StockImportRepository()) {}

  async list(filters: { from?: Date; to?: Date; supplierId?: string } = {}) {
    const stockImports = await this.stockImportRepository.findMany(filters);
    return stockImports.map(stockImportToDto);
  }

  async create(input: StockImportInput) {
    const data = stockImportSchema.parse(input);
    const code = data.code ?? (await this.generateImportCode());
    const totalAmount = data.items.reduce(
      (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice),
      0
    );

    const stockImport = await prisma.$transaction(async (tx) => {
      const importRepository = new StockImportRepository(tx);
      const inventoryRepository = new InventoryRepository(tx);

      const createdImport = await importRepository.create({
        code,
        supplierId: data.supplierId,
        importDate: new Date(data.importDate),
        note: data.note ?? null,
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
        const afterStock = beforeStock + item.quantity;

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: afterStock }
        });

        await inventoryRepository.create({
          productId: item.productId,
          type: "IMPORT",
          quantity: item.quantity,
          beforeStock,
          afterStock,
          note: `Nhập kho ${code}`
        });
      }

      return createdImport;
    });

    return stockImportToDto(stockImport);
  }

  private async generateImportCode() {
    const imports = await prisma.stockImport.findMany({
      select: { code: true }
    });
    const nextNumber =
      imports.reduce((max, stockImport) => {
        const match = /^NK-(\d+)$/.exec(stockImport.code);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 0) + 1;

    return `NK-${String(nextNumber).padStart(6, "0")}`;
  }
}

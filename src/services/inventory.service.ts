import { InventoryRepository } from "@/repositories/inventory.repository";
import { inventoryLogToDto } from "@/services/mappers";

export class InventoryService {
  constructor(private readonly inventoryRepository = new InventoryRepository()) {}

  async list(filters: { productId?: string; from?: Date; to?: Date } = {}) {
    const logs = await this.inventoryRepository.findMany(filters);
    return logs.map(inventoryLogToDto);
  }
}

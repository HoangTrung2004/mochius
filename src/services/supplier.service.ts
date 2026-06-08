import { SupplierRepository } from "@/repositories/supplier.repository";
import { supplierToDto } from "@/services/mappers";
import { supplierSchema, type SupplierInput } from "@/validations/supplier";

export class SupplierService {
  constructor(private readonly supplierRepository = new SupplierRepository()) {}

  async list(search?: string) {
    const suppliers = await this.supplierRepository.findMany(search);
    return suppliers.map(supplierToDto);
  }

  async create(input: SupplierInput) {
    const data = supplierSchema.parse(input);
    const supplier = await this.supplierRepository.create({
      code: data.code,
      name: data.name,
      phone: data.phone ?? null,
      email: data.email ?? null,
      address: data.address ?? null,
      note: data.note ?? null
    });
    return supplierToDto(supplier);
  }

  async update(id: string, input: SupplierInput) {
    const data = supplierSchema.parse(input);
    const supplier = await this.supplierRepository.update(id, {
      code: data.code,
      name: data.name,
      phone: data.phone ?? null,
      email: data.email ?? null,
      address: data.address ?? null,
      note: data.note ?? null
    });
    return supplierToDto(supplier);
  }

  async delete(id: string) {
    await this.supplierRepository.delete(id);
  }
}

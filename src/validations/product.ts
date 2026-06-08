import { z } from "zod";
import { numericString, optionalText, requiredString } from "@/validations/common";

export const productSchema = z.object({
  sku: requiredString("SKU"),
  barcode: optionalText,
  name: requiredString("Tên sản phẩm"),
  description: optionalText,
  categoryId: optionalText,
  costPrice: numericString("Giá vốn"),
  sellingPrice: numericString("Giá bán"),
  stock: z.coerce.number().int("Tồn kho phải là số nguyên").min(0, "Tồn kho không hợp lệ"),
  minStock: z.coerce.number().int("Tồn tối thiểu phải là số nguyên").min(0, "Tồn tối thiểu không hợp lệ"),
  status: z.enum(["ACTIVE", "INACTIVE"])
});

export type ProductInput = z.infer<typeof productSchema>;

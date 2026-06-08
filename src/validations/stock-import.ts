import { z } from "zod";
import {
  ensureUniqueProducts,
  numericString,
  optionalText,
  positiveInteger,
  requiredString
} from "@/validations/common";

export const stockImportItemSchema = z.object({
  productId: requiredString("Sản phẩm"),
  quantity: positiveInteger("Số lượng"),
  unitPrice: numericString("Đơn giá")
});

export const stockImportSchema = z.object({
  code: optionalText,
  supplierId: requiredString("Nhà cung cấp"),
  importDate: requiredString("Ngày nhập"),
  note: optionalText,
  items: z.array(stockImportItemSchema).min(1, "Cần ít nhất một sản phẩm").superRefine(ensureUniqueProducts)
});

export type StockImportInput = z.infer<typeof stockImportSchema>;

import { z } from "zod";
import { numericString, optionalText, positiveInteger, requiredString } from "@/validations/common";

export const stockImportItemSchema = z.object({
  productId: requiredString("Sản phẩm"),
  quantity: positiveInteger("Số lượng"),
  unitPrice: numericString("Đơn giá")
});

export const stockImportSchema = z.object({
  code: requiredString("Mã phiếu nhập"),
  supplierId: requiredString("Nhà cung cấp"),
  importDate: requiredString("Ngày nhập"),
  note: optionalText,
  items: z.array(stockImportItemSchema).min(1, "Cần ít nhất một sản phẩm")
});

export type StockImportInput = z.infer<typeof stockImportSchema>;

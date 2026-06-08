import { z } from "zod";
import { optionalText, requiredString } from "@/validations/common";

export const supplierSchema = z.object({
  code: requiredString("Mã nhà cung cấp"),
  name: requiredString("Tên nhà cung cấp"),
  phone: optionalText,
  email: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.string().email("Email không hợp lệ").optional()),
  address: optionalText,
  note: optionalText
});

export type SupplierInput = z.infer<typeof supplierSchema>;

import { z } from "zod";
import { optionalText, requiredString } from "@/validations/common";

export const supplierSchema = z.object({
  code: optionalText,
  name: requiredString("Ten nha cung cap"),
  phone: optionalText,
  email: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.string().email("Email khong hop le").optional()),
  address: optionalText,
  note: optionalText
});

export type SupplierInput = z.infer<typeof supplierSchema>;

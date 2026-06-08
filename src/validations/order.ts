import { z } from "zod";
import { optionalText, positiveInteger, requiredString } from "@/validations/common";

const moneyValue = z.coerce.number().min(0, "Gia tri khong hop le").optional().default(0);

export const orderItemSchema = z.object({
  productId: requiredString("San pham"),
  quantity: positiveInteger("So luong"),
  unitPrice: moneyValue
});

export const orderSchema = z.object({
  orderCode: requiredString("Ma don"),
  orderSource: z.enum(["OFFLINE", "TIKTOK"]),
  customerName: optionalText,
  customerPhone: optionalText,
  customerAddress: optionalText,
  shippingFee: moneyValue,
  platformFee: moneyValue,
  status: z.enum(["NEW", "PROCESSING", "COMPLETED", "CANCELLED"]),
  items: z.array(orderItemSchema).min(1, "Can it nhat mot san pham")
});

export type OrderFormInput = z.input<typeof orderSchema>;
export type OrderInput = z.output<typeof orderSchema>;

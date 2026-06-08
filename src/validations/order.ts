import { z } from "zod";
import {
  ensureUniqueProducts,
  optionalText,
  positiveInteger,
  requiredString
} from "@/validations/common";

const moneyValue = z.coerce.number().min(0, "Giá trị không hợp lệ").optional().default(0);

export const orderItemSchema = z.object({
  productId: requiredString("Sản phẩm"),
  quantity: positiveInteger("Số lượng"),
  unitPrice: moneyValue
});

export const orderSchema = z.object({
  orderCode: requiredString("Mã đơn"),
  orderSource: z.enum(["OFFLINE", "TIKTOK"]),
  customerName: optionalText,
  customerPhone: optionalText,
  customerAddress: optionalText,
  shippingFee: moneyValue,
  platformFee: moneyValue,
  status: z.enum(["NEW", "PROCESSING", "COMPLETED", "CANCELLED"]),
  items: z.array(orderItemSchema).min(1, "Cần ít nhất một sản phẩm").superRefine(ensureUniqueProducts)
});

export type OrderFormInput = z.input<typeof orderSchema>;
export type OrderInput = z.output<typeof orderSchema>;

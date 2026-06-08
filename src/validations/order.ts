import { z } from "zod";
import { numericString, optionalText, positiveInteger, requiredString } from "@/validations/common";

export const orderItemSchema = z.object({
  productId: requiredString("Sản phẩm"),
  quantity: positiveInteger("Số lượng"),
  unitPrice: numericString("Đơn giá")
});

export const orderSchema = z.object({
  orderCode: requiredString("Mã đơn"),
  orderSource: z.enum(["OFFLINE", "TIKTOK"]),
  customerName: optionalText,
  customerPhone: optionalText,
  customerAddress: optionalText,
  shippingFee: numericString("Phí vận chuyển"),
  platformFee: numericString("Phí sàn"),
  status: z.enum(["NEW", "PROCESSING", "COMPLETED", "CANCELLED"]),
  items: z.array(orderItemSchema).min(1, "Cần ít nhất một sản phẩm")
});

export type OrderInput = z.infer<typeof orderSchema>;

import { z } from "zod";

export const requiredString = (label: string) =>
  z.string().trim().min(1, `${label} là bắt buộc`);

export const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

export const numericString = (label: string, min = 0) =>
  z.coerce.number({ invalid_type_error: `${label} phải là số` }).min(min, `${label} không hợp lệ`);

export const positiveInteger = (label: string) =>
  z.coerce
    .number({ invalid_type_error: `${label} phải là số` })
    .int(`${label} phải là số nguyên`)
    .positive(`${label} phải lớn hơn 0`);

export function ensureUniqueProducts<T extends { productId: string }>(
  items: T[],
  context: z.RefinementCtx
) {
  const seen = new Set<string>();

  items.forEach((item, index) => {
    if (!item.productId) return;

    if (seen.has(item.productId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: [index, "productId"],
        message: "Sản phẩm bị trùng trong cùng chứng từ"
      });
      return;
    }

    seen.add(item.productId);
  });
}

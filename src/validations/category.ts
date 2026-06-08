import { z } from "zod";
import { optionalText, requiredString } from "@/validations/common";

export const categorySchema = z.object({
  name: requiredString("Tên danh mục"),
  slug: optionalText,
  description: optionalText
});

export type CategoryInput = z.infer<typeof categorySchema>;

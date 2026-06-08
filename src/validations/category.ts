import { z } from "zod";
import { requiredString } from "@/validations/common";

export const categorySchema = z.object({
  name: requiredString("Ten danh muc")
});

export type CategoryInput = z.infer<typeof categorySchema>;

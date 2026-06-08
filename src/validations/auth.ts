import { z } from "zod";
import { requiredString } from "@/validations/common";

export const loginSchema = z.object({
  email: requiredString("Email").email("Email không hợp lệ"),
  password: requiredString("Mật khẩu")
});

export type LoginInput = z.infer<typeof loginSchema>;

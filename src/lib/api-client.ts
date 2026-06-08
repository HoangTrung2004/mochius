import type { ApiErrorResponse, ApiResponse } from "@/types/api";

export async function apiClient<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(!(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const payload = (await response.json()) as ApiResponse<T> | ApiErrorResponse;
  if (!response.ok) {
    throw new Error("error" in payload ? payload.error : "Có lỗi xảy ra");
  }

  return (payload as ApiResponse<T>).data;
}

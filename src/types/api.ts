export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}

export interface ApiSuccess<T> {
  data: T;
}

export interface ApiErrorShape {
  message: string;
  status: number;
  code?: string;
  details?: unknown;
}

export interface ApiListResponse<T> {
  items: T[];
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

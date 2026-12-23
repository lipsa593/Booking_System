import type { PaginationQuery } from "./common.types.js";

export interface CreateServiceInput {
  name: string;
  description?: string | null;
  price: number;
  duration: number;
  image?: string | null;
  isActive?: boolean;
}

export type UpdateServiceInput = Partial<CreateServiceInput>;

export interface ServiceQuery extends PaginationQuery {
  isActive?: string;
}

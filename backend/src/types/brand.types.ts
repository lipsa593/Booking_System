import type { PaginationQuery } from "./common.types.js";

export interface CreateBrandInput {
  name: string;
  image?: string | null;
  isActive?: boolean;
}

export type UpdateBrandInput = Partial<CreateBrandInput>;

export interface BrandQuery extends PaginationQuery {
  isActive?: string;
}

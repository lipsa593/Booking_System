import type { PaginationQuery } from "./common.types.js";

export type UserRole = "CUSTOMER" | "ADMIN" | "THERAPIST";

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  role?: UserRole;
  isActive?: boolean;
}

export type UpdateUserInput = Partial<CreateUserInput>;

export interface UserQuery extends PaginationQuery {
  role?: UserRole;
  isActive?: string;
}

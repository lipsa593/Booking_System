import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export type UserRole = "CUSTOMER" | "ADMIN" | "THERAPIST"; // Make this value available to other files
// Blank line
export interface CreateUserInput { // Make this value available to other files
  name: string; // Continue the simple backend code
  email: string; // Continue the simple backend code
  password: string; // Continue the simple backend code
  phone?: string | null; // Continue the simple backend code
  role?: UserRole; // Continue the simple backend code
  isActive?: boolean; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateUserInput = Partial<CreateUserInput>; // Make this value available to other files
// Blank line
export interface UserQuery extends PaginationQuery { // Make this value available to other files
  role?: UserRole; // Continue the simple backend code
  isActive?: string; // Continue the simple backend code
} // End a code block

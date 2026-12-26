import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export interface CreateServiceInput { // Make this value available to other files
  name: string; // Continue the simple backend code
  category: string; // Continue the simple backend code
  description?: string | null; // Continue the simple backend code
  price: number; // Continue the simple backend code
  duration: number; // Continue the simple backend code
  image?: string | null; // Continue the simple backend code
  isActive?: boolean; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateServiceInput = Partial<CreateServiceInput>; // Make this value available to other files
// Blank line
export interface ServiceQuery extends PaginationQuery { // Make this value available to other files
  isActive?: string; // Continue the simple backend code
} // End a code block

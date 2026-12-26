import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export interface CreateBrandInput { // Make this value available to other files
  name: string; // Continue the simple backend code
  image?: string | null; // Continue the simple backend code
  isActive?: boolean; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateBrandInput = Partial<CreateBrandInput>; // Make this value available to other files
// Blank line
export interface BrandQuery extends PaginationQuery { // Make this value available to other files
  isActive?: string; // Continue the simple backend code
} // End a code block

export interface PaginationQuery { // Make this value available to other files
  search?: string; // Continue the simple backend code
  page?: string; // Continue the simple backend code
  limit?: string; // Continue the simple backend code
} // End a code block
// Blank line
export interface Pagination { // Make this value available to other files
  total: number; // Continue the simple backend code
  page: number; // Continue the simple backend code
  limit: number; // Continue the simple backend code
  totalPages: number; // Continue the simple backend code
} // End a code block
// Blank line
export interface PageOptions { // Make this value available to other files
  page: number; // Continue the simple backend code
  limit: number; // Continue the simple backend code
} // End a code block

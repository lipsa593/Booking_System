import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export interface CreateReviewInput { // Make this value available to other files
  userId: number; // Continue the simple backend code
  bookingId: number; // Continue the simple backend code
  rating: number; // Continue the simple backend code
  comment?: string | null; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateReviewInput = Partial<CreateReviewInput>; // Make this value available to other files
// Blank line
export interface ReviewQuery extends PaginationQuery { // Make this value available to other files
  userId?: string; // Continue the simple backend code
  bookingId?: string; // Continue the simple backend code
  rating?: string; // Continue the simple backend code
} // End a code block

import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export interface CreateTimeOffInput { // Make this value available to other files
  teamId: number; // Continue the simple backend code
  startDate: string; // Continue the simple backend code
  endDate: string; // Continue the simple backend code
  reason?: string | null; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateTimeOffInput = Partial<CreateTimeOffInput>; // Make this value available to other files
// Blank line
export interface TimeOffQuery extends PaginationQuery { // Make this value available to other files
  teamId?: string; // Continue the simple backend code
  from?: string; // Continue the simple backend code
  to?: string; // Continue the simple backend code
} // End a code block

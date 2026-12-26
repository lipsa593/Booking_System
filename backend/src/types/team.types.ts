import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export interface CreateTeamInput { // Make this value available to other files
  userId: number; // Continue the simple backend code
  name: string; // Continue the simple backend code
  specialization?: string | null; // Continue the simple backend code
  experience?: number | null; // Continue the simple backend code
  bio?: string | null; // Continue the simple backend code
  profileImage?: string | null; // Continue the simple backend code
  isAvailable?: boolean; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateTeamInput = Partial<CreateTeamInput>; // Make this value available to other files
// Blank line
export interface TeamQuery extends PaginationQuery { // Make this value available to other files
  isAvailable?: string; // Continue the simple backend code
} // End a code block

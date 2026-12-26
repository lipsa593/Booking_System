import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export interface CreateWorkingScheduleInput { // Make this value available to other files
  teamId: number; // Continue the simple backend code
  dayOfWeek: number; // Continue the simple backend code
  startTime: string; // Continue the simple backend code
  endTime: string; // Continue the simple backend code
  isWorking?: boolean; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateWorkingScheduleInput = Partial<CreateWorkingScheduleInput>; // Make this value available to other files
// Blank line
export interface WorkingScheduleQuery extends PaginationQuery { // Make this value available to other files
  teamId?: string; // Continue the simple backend code
  dayOfWeek?: string; // Continue the simple backend code
} // End a code block

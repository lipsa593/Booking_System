import type { PaginationQuery } from "./common.types.js"; // Load an imported value or module
// Blank line
export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED"; // Make this value available to other files
// Blank line
export interface CreateBookingInput { // Make this value available to other files
  userId: number; // Continue the simple backend code
  teamId: number; // Continue the simple backend code
  serviceId: number; // Continue the simple backend code
  bookingDate: string; // Continue the simple backend code
  startTime: string; // Continue the simple backend code
  endTime: string; // Continue the simple backend code
  totalPrice?: number; // Continue the simple backend code
  notes?: string | null; // Continue the simple backend code
  status?: BookingStatus; // Continue the simple backend code
} // End a code block
// Blank line
export type UpdateBookingInput = Partial<CreateBookingInput>; // Make this value available to other files
// Blank line
export interface BookingQuery extends PaginationQuery { // Make this value available to other files
  userId?: string; // Continue the simple backend code
  teamId?: string; // Continue the simple backend code
  serviceId?: string; // Continue the simple backend code
  status?: BookingStatus; // Continue the simple backend code
  from?: string; // Continue the simple backend code
  to?: string; // Continue the simple backend code
} // End a code block

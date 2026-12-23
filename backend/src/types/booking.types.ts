import type { PaginationQuery } from "./common.types.js";

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface CreateBookingInput {
  userId: number;
  teamId: number;
  serviceId: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice?: number;
  notes?: string | null;
  status?: BookingStatus;
}

export type UpdateBookingInput = Partial<CreateBookingInput>;

export interface BookingQuery extends PaginationQuery {
  userId?: string;
  teamId?: string;
  serviceId?: string;
  status?: BookingStatus;
  from?: string;
  to?: string;
}

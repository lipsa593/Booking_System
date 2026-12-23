import type { PaginationQuery } from "./common.types.js";

export interface CreateReviewInput {
  userId: number;
  bookingId: number;
  rating: number;
  comment?: string | null;
}

export type UpdateReviewInput = Partial<CreateReviewInput>;

export interface ReviewQuery extends PaginationQuery {
  userId?: string;
  bookingId?: string;
  rating?: string;
}

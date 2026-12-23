import type { PaginationQuery } from "./common.types.js";

export interface CreateTimeOffInput {
  teamId: number;
  startDate: string;
  endDate: string;
  reason?: string | null;
}

export type UpdateTimeOffInput = Partial<CreateTimeOffInput>;

export interface TimeOffQuery extends PaginationQuery {
  teamId?: string;
  from?: string;
  to?: string;
}

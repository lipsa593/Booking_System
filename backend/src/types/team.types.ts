import type { PaginationQuery } from "./common.types.js";

export interface CreateTeamInput {
  userId: number;
  name: string;
  specialization?: string | null;
  experience?: number | null;
  bio?: string | null;
  profileImage?: string | null;
  isAvailable?: boolean;
}

export type UpdateTeamInput = Partial<CreateTeamInput>;

export interface TeamQuery extends PaginationQuery {
  isAvailable?: string;
}

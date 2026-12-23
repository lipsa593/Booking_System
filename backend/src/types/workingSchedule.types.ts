import type { PaginationQuery } from "./common.types.js";

export interface CreateWorkingScheduleInput {
  teamId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isWorking?: boolean;
}

export type UpdateWorkingScheduleInput = Partial<CreateWorkingScheduleInput>;

export interface WorkingScheduleQuery extends PaginationQuery {
  teamId?: string;
  dayOfWeek?: string;
}

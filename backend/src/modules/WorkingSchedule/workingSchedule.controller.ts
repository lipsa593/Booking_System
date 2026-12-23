import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type {
  CreateWorkingScheduleInput,
  UpdateWorkingScheduleInput,
  WorkingScheduleQuery,
} from "../../types/workingSchedule.types.js";
import {
  parseId,
  requireBoolean,
  requireNonNegativeInteger,
  requirePositiveNumber,
  requireText,
} from "../../utils/request.js";
import {
  createWorkingSchedule,
  deleteWorkingSchedule,
  getAllWorkingSchedules,
  getWorkingScheduleById,
  updateWorkingSchedule,
} from "./workingSchedule.service.js";

function getTime(value: unknown, fieldName: string): string {
  const time = requireText(value, fieldName);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new AppError(400, `${fieldName} must use HH:mm format`);
  }
  return time;
}

function getScheduleData(
  body: CreateWorkingScheduleInput | UpdateWorkingScheduleInput,
  required: boolean,
): UpdateWorkingScheduleInput {
  const data: UpdateWorkingScheduleInput = {};
  if (body.teamId !== undefined || required) data.teamId = requirePositiveNumber(body.teamId, "teamId");
  if (body.dayOfWeek !== undefined || required) {
    const day = requireNonNegativeInteger(body.dayOfWeek, "dayOfWeek");
    if (day > 6) throw new AppError(400, "dayOfWeek must be a number from 0 to 6");
    data.dayOfWeek = day;
  }
  if (body.startTime !== undefined || required) data.startTime = getTime(body.startTime, "startTime");
  if (body.endTime !== undefined || required) data.endTime = getTime(body.endTime, "endTime");
  if (body.isWorking !== undefined) data.isWorking = requireBoolean(body.isWorking, "isWorking");
  if (data.startTime && data.endTime && data.startTime >= data.endTime) {
    throw new AppError(400, "endTime must be later than startTime");
  }
  return data;
}

function getScheduleQuery(request: Request): WorkingScheduleQuery {
  const { page, limit, teamId, dayOfWeek } = request.query;
  const query = {
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof teamId === "string" && { teamId }),
    ...(typeof dayOfWeek === "string" && { dayOfWeek }),
  };
  if (query.teamId !== undefined) parseId(query.teamId);
  if (query.dayOfWeek !== undefined) {
    const day = Number(query.dayOfWeek);
    if (!Number.isInteger(day) || day < 0 || day > 6) throw new AppError(400, "dayOfWeek must be a number from 0 to 6");
  }
  return query;
}

export async function createWorkingScheduleHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getScheduleData((request.body ?? {}) as CreateWorkingScheduleInput, true) as CreateWorkingScheduleInput;
    response.status(201).json(await createWorkingSchedule(data));
  } catch (error) {
    next(error);
  }
}

export async function listWorkingSchedules(request: Request, response: Response, next: NextFunction) {
  try {
    response.status(200).json(await getAllWorkingSchedules(getScheduleQuery(request)));
  } catch (error) {
    next(error);
  }
}

export async function getWorkingSchedule(request: Request, response: Response, next: NextFunction) {
  try {
    const schedule = await getWorkingScheduleById(parseId(request.params.id));
    if (!schedule) {
      response.status(404).json({ success: false, message: "Working schedule not found" });
      return;
    }
    response.status(200).json(schedule);
  } catch (error) {
    next(error);
  }
}

export async function updateWorkingScheduleHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getScheduleData((request.body ?? {}) as UpdateWorkingScheduleInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    response.status(200).json(await updateWorkingSchedule(parseId(request.params.id), data));
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkingScheduleHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteWorkingSchedule(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}

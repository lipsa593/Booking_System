import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { CreateTimeOffInput, TimeOffQuery, UpdateTimeOffInput } from "../../types/timeOff.types.js";
import { parseDate, parseId, parseOptionalText, requirePositiveNumber } from "../../utils/request.js";
import { createTimeOff, deleteTimeOff, getAllTimeOff, getTimeOffById, updateTimeOff } from "./timeOff.service.js";

function getTimeOffData(body: CreateTimeOffInput | UpdateTimeOffInput, required: boolean): UpdateTimeOffInput {
  const data: UpdateTimeOffInput = {};
  if (body.teamId !== undefined || required) data.teamId = requirePositiveNumber(body.teamId, "teamId");
  if (body.startDate !== undefined || required) {
    data.startDate = parseDate(String(body.startDate ?? ""), "startDate").toISOString();
  }
  if (body.endDate !== undefined || required) {
    data.endDate = parseDate(String(body.endDate ?? ""), "endDate").toISOString();
  }
  if (body.reason !== undefined) data.reason = parseOptionalText(body.reason, "reason");
  const start = data.startDate ? new Date(data.startDate) : undefined;
  const end = data.endDate ? new Date(data.endDate) : undefined;
  if (start && end && end < start) throw new AppError(400, "endDate must be on or after startDate");
  return data;
}

function getTimeOffQuery(request: Request): TimeOffQuery {
  const { page, limit, teamId, from, to } = request.query;
  const query = {
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof teamId === "string" && { teamId }),
    ...(typeof from === "string" && { from: parseDate(from, "from").toISOString() }),
    ...(typeof to === "string" && { to: parseDate(to, "to").toISOString() }),
  };
  if (query.teamId !== undefined) parseId(query.teamId);
  return query;
}

export async function createTimeOffHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getTimeOffData((request.body ?? {}) as CreateTimeOffInput, true) as CreateTimeOffInput;
    response.status(201).json(await createTimeOff(data));
  } catch (error) {
    next(error);
  }
}

export async function listTimeOff(request: Request, response: Response, next: NextFunction) {
  try {
    response.status(200).json(await getAllTimeOff(getTimeOffQuery(request)));
  } catch (error) {
    next(error);
  }
}

export async function getTimeOff(request: Request, response: Response, next: NextFunction) {
  try {
    const timeOff = await getTimeOffById(parseId(request.params.id));
    if (!timeOff) {
      response.status(404).json({ success: false, message: "Time off not found" });
      return;
    }
    response.status(200).json(timeOff);
  } catch (error) {
    next(error);
  }
}

export async function updateTimeOffHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getTimeOffData((request.body ?? {}) as UpdateTimeOffInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    response.status(200).json(await updateTimeOff(parseId(request.params.id), data));
  } catch (error) {
    next(error);
  }
}

export async function deleteTimeOffHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteTimeOff(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}

import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { BookingQuery, BookingStatus, CreateBookingInput, UpdateBookingInput } from "../../types/booking.types.js";
import { parseId, parseDate, parseOptionalText, requirePositiveNumber } from "../../utils/request.js";
import {
  createBooking,
  deleteBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
} from "./booking.service.js";

const statuses: BookingStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

function getBookingStatus(value: unknown): BookingStatus | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !statuses.includes(value as BookingStatus)) {
    throw new AppError(400, "status must be PENDING, CONFIRMED, COMPLETED, or CANCELLED");
  }
  return value as BookingStatus;
}

function readBookingData(body: CreateBookingInput | UpdateBookingInput, required: boolean): UpdateBookingInput {
  const data: UpdateBookingInput = {};
  if (body.userId !== undefined || required) data.userId = requirePositiveNumber(body.userId, "userId");
  if (body.teamId !== undefined || required) data.teamId = requirePositiveNumber(body.teamId, "teamId");
  if (body.serviceId !== undefined || required) data.serviceId = requirePositiveNumber(body.serviceId, "serviceId");
  if (body.bookingDate !== undefined || required) data.bookingDate = parseDate(String(body.bookingDate ?? ""), "bookingDate").toISOString();
  if (body.startTime !== undefined || required) data.startTime = parseDate(String(body.startTime ?? ""), "startTime").toISOString();
  if (body.endTime !== undefined || required) data.endTime = parseDate(String(body.endTime ?? ""), "endTime").toISOString();
  if (body.totalPrice !== undefined && (typeof body.totalPrice !== "number" || body.totalPrice < 0)) {
    throw new AppError(400, "totalPrice must be a positive number");
  }
  if (body.notes !== undefined) data.notes = parseOptionalText(body.notes, "notes");
  if (body.status !== undefined) data.status = getBookingStatus(body.status)!;
  return data;
}

function getBookingQuery(request: Request): BookingQuery {
  const { page, limit, userId, teamId, serviceId, status, from, to } = request.query;
  return {
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof userId === "string" && { userId }),
    ...(typeof teamId === "string" && { teamId }),
    ...(typeof serviceId === "string" && { serviceId }),
    ...(typeof status === "string" && { status: getBookingStatus(status)! }),
    ...(typeof from === "string" && { from }),
    ...(typeof to === "string" && { to }),
  };
}

export async function createBookingHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = readBookingData((request.body ?? {}) as CreateBookingInput, true) as CreateBookingInput;
    response.status(201).json(await createBooking(data));
  } catch (error) {
    next(error);
  }
}

export async function listBookings(request: Request, response: Response, next: NextFunction) {
  try {
    const query = getBookingQuery(request);
    for (const [field, value] of [["userId", query.userId], ["teamId", query.teamId], ["serviceId", query.serviceId]] as const) {
      if (value !== undefined) parseId(value);
    }
    response.status(200).json(await getAllBookings(query));
  } catch (error) {
    next(error);
  }
}

export async function getBooking(request: Request, response: Response, next: NextFunction) {
  try {
    const booking = await getBookingById(parseId(request.params.id));
    if (!booking) {
      response.status(404).json({ success: false, message: "Booking not found" });
      return;
    }
    response.status(200).json(booking);
  } catch (error) {
    next(error);
  }
}

export async function updateBookingHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = readBookingData((request.body ?? {}) as UpdateBookingInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    response.status(200).json(await updateBooking(parseId(request.params.id), data));
  } catch (error) {
    next(error);
  }
}

export async function deleteBookingHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteBooking(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
import prisma from "../../config/prisma.js";
import { AppError } from "../../errors/AppError.js";
import type { BookingQuery, BookingStatus, CreateBookingInput, UpdateBookingInput } from "../../types/booking.types.js";
import { parsePagination } from "../../utils/request.js";

const bookingIncludes = {
  user: { select: { id: true, name: true, email: true, phone: true } },
  team: { select: { id: true, name: true } },
  service: { select: { id: true, name: true, duration: true, price: true } },
  review: true,
};

async function validateBooking(data: CreateBookingInput, ignoredBookingId?: number) {
  const bookingDate = new Date(data.bookingDate);
  const startTime = new Date(data.startTime);
  const endTime = new Date(data.endTime);

  if ([bookingDate, startTime, endTime].some(date => Number.isNaN(date.getTime()))) {
    throw new AppError(400, "bookingDate, startTime, and endTime must be valid dates");
  }
  if (endTime <= startTime) {
    throw new AppError(400, "endTime must be later than startTime");
  }

  const [service, team] = await Promise.all([
    prisma.service.findUnique({ where: { id: data.serviceId } }),
    prisma.team.findUnique({ where: { id: data.teamId } }),
  ]);
  if (!service || !service.isActive) throw new AppError(400, "The selected service is unavailable");
  if (!team || !team.isAvailable) throw new AppError(400, "The selected team member is unavailable");
  if (endTime.getTime() - startTime.getTime() !== service.duration * 60_000) {
    throw new AppError(400, "The booking time must match the service duration");
  }
  if (
    bookingDate.toISOString().slice(0, 10) !== startTime.toISOString().slice(0, 10) ||
    bookingDate.toISOString().slice(0, 10) !== endTime.toISOString().slice(0, 10)
  ) {
    throw new AppError(400, "The booking date and appointment times must be on the same day");
  }

  const schedule = await prisma.workingSchedule.findUnique({
    where: {
      teamId_dayOfWeek: {
        teamId: data.teamId,
        dayOfWeek: bookingDate.getUTCDay(),
      },
    },
  });
  if (!schedule || !schedule.isWorking) {
    throw new AppError(409, "The selected team member does not work on that day");
  }
  const startMinutes = startTime.getUTCHours() * 60 + startTime.getUTCMinutes();
  const endMinutes = endTime.getUTCHours() * 60 + endTime.getUTCMinutes();
  const scheduleStart = Number(schedule.startTime.slice(0, 2)) * 60 + Number(schedule.startTime.slice(3, 5));
  const scheduleEnd = Number(schedule.endTime.slice(0, 2)) * 60 + Number(schedule.endTime.slice(3, 5));
  if (startMinutes < scheduleStart || endMinutes > scheduleEnd) {
    throw new AppError(409, "The appointment is outside the team member's working hours");
  }

  const dayStart = new Date(bookingDate);
  dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

  const timeOff = await prisma.timeOff.findFirst({
    where: {
      teamId: data.teamId,
      startDate: { lt: dayEnd },
      endDate: { gte: dayStart },
    },
  });
  if (timeOff) throw new AppError(409, "The selected team member is unavailable on that date");

  const collision = await prisma.booking.findFirst({
    where: {
      teamId: data.teamId,
      status: { not: "CANCELLED" },
      startTime: { lt: endTime },
      endTime: { gt: startTime },
      ...(ignoredBookingId !== undefined && { id: { not: ignoredBookingId } }),
    },
  });
  if (collision) throw new AppError(409, "That appointment time is already booked");

  return { bookingDate, startTime, endTime, totalPrice: service.price };
}

export async function createBooking(data: CreateBookingInput) {
  const validated = await validateBooking(data);
  return prisma.booking.create({
    data: {
      userId: data.userId,
      teamId: data.teamId,
      serviceId: data.serviceId,
      bookingDate: validated.bookingDate,
      startTime: validated.startTime,
      endTime: validated.endTime,
      totalPrice: validated.totalPrice,
      ...(data.notes !== undefined && { notes: data.notes }),
      ...(data.status !== undefined && { status: data.status }),
    },
    include: bookingIncludes,
  });
}

export async function getAllBookings(query: BookingQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const from = query.from === undefined ? undefined : new Date(query.from);
  const to = query.to === undefined ? undefined : new Date(query.to);
  if (from && Number.isNaN(from.getTime())) throw new AppError(400, "from must be a valid date");
  if (to && Number.isNaN(to.getTime())) throw new AppError(400, "to must be a valid date");

  const where = {
    ...(query.userId && { userId: Number(query.userId) }),
    ...(query.teamId && { teamId: Number(query.teamId) }),
    ...(query.serviceId && { serviceId: Number(query.serviceId) }),
    ...(query.status && { status: query.status }),
    ...((from || to)
      ? {
          bookingDate: {
            ...(from && { gte: from }),
            ...(to && { lte: to }),
          },
        }
      : {}),
  };
  const [bookings, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where,
      include: bookingIncludes,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { bookingDate: "asc" },
    }),
    prisma.booking.count({ where }),
  ]);
  return {
    bookings,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getBookingById(id: number) {
  return prisma.booking.findUnique({ where: { id }, include: bookingIncludes });
}

export async function updateBooking(id: number, data: UpdateBookingInput) {
  const current = await prisma.booking.findUnique({ where: { id } });
  if (!current) throw new AppError(404, "Booking not found");

  const status = data.status ?? (current.status as BookingStatus);
  const notes = data.notes === undefined ? current.notes : data.notes;
  const appointmentChanged = [
    data.userId,
    data.teamId,
    data.serviceId,
    data.bookingDate,
    data.startTime,
    data.endTime,
  ].some(value => value !== undefined);
  const nextData: CreateBookingInput = {
    userId: data.userId ?? current.userId,
    teamId: data.teamId ?? current.teamId,
    serviceId: data.serviceId ?? current.serviceId,
    bookingDate: data.bookingDate ?? current.bookingDate.toISOString(),
    startTime: data.startTime ?? current.startTime.toISOString(),
    endTime: data.endTime ?? current.endTime.toISOString(),
    notes,
    status,
  };
  const validated = appointmentChanged
    ? await validateBooking(nextData, id)
    : {
        bookingDate: current.bookingDate,
        startTime: current.startTime,
        endTime: current.endTime,
        totalPrice: current.totalPrice,
      };

  return prisma.booking.update({
    where: { id },
    data: {
      userId: nextData.userId,
      teamId: nextData.teamId,
      serviceId: nextData.serviceId,
      bookingDate: validated.bookingDate,
      startTime: validated.startTime,
      endTime: validated.endTime,
      totalPrice: validated.totalPrice,
      notes,
      status,
    },
    include: bookingIncludes,
  });
}

export async function deleteBooking(id: number) {
  return prisma.booking.delete({ where: { id } });
}
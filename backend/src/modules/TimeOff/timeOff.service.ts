import prisma from "../../config/prisma.js";
import { AppError } from "../../errors/AppError.js";
import { parsePagination } from "../../utils/request.js";
import type { CreateTimeOffInput, TimeOffQuery, UpdateTimeOffInput } from "../../types/timeOff.types.js";

export async function createTimeOff(data: CreateTimeOffInput) {
  return prisma.timeOff.create({
    data: {
      teamId: data.teamId,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      ...(data.reason !== undefined && { reason: data.reason }),
    },
  });
}

export async function getAllTimeOff(query: TimeOffQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const where = {
    ...(query.teamId && { teamId: Number(query.teamId) }),
    ...((query.from || query.to) && {
      ...(query.from && { endDate: { gte: new Date(query.from) } }),
      ...(query.to && { startDate: { lte: new Date(query.to) } }),
    }),
  };
  const [timeOff, total] = await prisma.$transaction([
    prisma.timeOff.findMany({
      where,
      include: { team: { select: { id: true, name: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { startDate: "asc" },
    }),
    prisma.timeOff.count({ where }),
  ]);
  return {
    timeOff,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getTimeOffById(id: number) {
  return prisma.timeOff.findUnique({
    where: { id },
    include: { team: { select: { id: true, name: true } } },
  });
}

export async function updateTimeOff(id: number, data: UpdateTimeOffInput) {
  const current = await prisma.timeOff.findUnique({ where: { id } });
  if (!current) throw new AppError(404, "Time off not found");

  const startDate = data.startDate === undefined ? current.startDate : new Date(data.startDate);
  const endDate = data.endDate === undefined ? current.endDate : new Date(data.endDate);
  if (endDate < startDate) {
    throw new AppError(400, "endDate must be on or after startDate");
  }
  return prisma.timeOff.update({
    where: { id },
    data: {
      ...(data.teamId !== undefined && { teamId: data.teamId }),
      ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
      ...(data.endDate !== undefined && { endDate: new Date(data.endDate) }),
      ...(data.reason !== undefined && { reason: data.reason }),
    },
  });
}

export async function deleteTimeOff(id: number) {
  return prisma.timeOff.delete({ where: { id } });
}

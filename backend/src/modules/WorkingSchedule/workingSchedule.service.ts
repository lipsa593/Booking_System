import prisma from "../../config/prisma.js";
import { AppError } from "../../errors/AppError.js";
import { parsePagination } from "../../utils/request.js";
import type {
  CreateWorkingScheduleInput,
  UpdateWorkingScheduleInput,
  WorkingScheduleQuery,
} from "../../types/workingSchedule.types.js";

export async function createWorkingSchedule(data: CreateWorkingScheduleInput) {
  return prisma.workingSchedule.create({ data });
}

export async function getAllWorkingSchedules(query: WorkingScheduleQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const where = {
    ...(query.teamId && { teamId: Number(query.teamId) }),
    ...(query.dayOfWeek !== undefined && { dayOfWeek: Number(query.dayOfWeek) }),
  };
  const [schedules, total] = await prisma.$transaction([
    prisma.workingSchedule.findMany({
      where,
      include: { team: { select: { id: true, name: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [{ teamId: "asc" }, { dayOfWeek: "asc" }],
    }),
    prisma.workingSchedule.count({ where }),
  ]);
  return {
    schedules,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getWorkingScheduleById(id: number) {
  return prisma.workingSchedule.findUnique({
    where: { id },
    include: { team: { select: { id: true, name: true } } },
  });
}

export async function updateWorkingSchedule(id: number, data: UpdateWorkingScheduleInput) {
  const current = await prisma.workingSchedule.findUnique({ where: { id } });
  if (!current) throw new AppError(404, "Working schedule not found");

  const startTime = data.startTime ?? current.startTime;
  const endTime = data.endTime ?? current.endTime;
  if (startTime >= endTime) {
    throw new AppError(400, "endTime must be later than startTime");
  }
  return prisma.workingSchedule.update({ where: { id }, data });
}

export async function deleteWorkingSchedule(id: number) {
  return prisma.workingSchedule.delete({ where: { id } });
}

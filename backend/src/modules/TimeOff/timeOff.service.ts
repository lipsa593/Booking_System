import prisma from "../../config/prisma.js"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
import type { CreateTimeOffInput, TimeOffQuery, UpdateTimeOffInput } from "../../types/timeOff.types.js"; // Load an imported value or module
// Blank line
export async function createTimeOff(data: CreateTimeOffInput) { // Make this value available to other files
  return prisma.timeOff.create({ // Send this value back from the function
    data: { // Continue the simple backend code
      teamId: data.teamId, // Continue the simple backend code
      startDate: new Date(data.startDate), // Continue the simple backend code
      endDate: new Date(data.endDate), // Continue the simple backend code
      ...(data.reason !== undefined && { reason: data.reason }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function getAllTimeOff(query: TimeOffQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const where = { // Store a value in a local variable
    ...(query.teamId && { teamId: Number(query.teamId) }), // Continue the simple backend code
    ...((query.from || query.to) && { // Continue the simple backend code
      ...(query.from && { endDate: { gte: new Date(query.from) } }), // Continue the simple backend code
      ...(query.to && { startDate: { lte: new Date(query.to) } }), // Continue the simple backend code
    }), // Continue the simple backend code
  }; // Continue the simple backend code
  const [timeOff, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.timeOff.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      include: { team: { select: { id: true, name: true } } }, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { startDate: "asc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.timeOff.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
  return { // Send this value back from the function
    timeOff, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getTimeOffById(id: number) { // Make this value available to other files
  return prisma.timeOff.findUnique({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    include: { team: { select: { id: true, name: true } } }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function updateTimeOff(id: number, data: UpdateTimeOffInput) { // Make this value available to other files
  const current = await prisma.timeOff.findUnique({ where: { id } }); // Store a value in a local variable
  if (!current) throw new AppError(404, "Time off not found"); // Run this code only when the condition is true
// Blank line
  const startDate = data.startDate === undefined ? current.startDate : new Date(data.startDate); // Store a value in a local variable
  const endDate = data.endDate === undefined ? current.endDate : new Date(data.endDate); // Store a value in a local variable
  if (endDate < startDate) { // Run this code only when the condition is true
    throw new AppError(400, "endDate must be on or after startDate"); // Stop and report an error
  } // End a code block
  return prisma.timeOff.update({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    data: { // Continue the simple backend code
      ...(data.teamId !== undefined && { teamId: data.teamId }), // Continue the simple backend code
      ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }), // Continue the simple backend code
      ...(data.endDate !== undefined && { endDate: new Date(data.endDate) }), // Continue the simple backend code
      ...(data.reason !== undefined && { reason: data.reason }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function deleteTimeOff(id: number) { // Make this value available to other files
  return prisma.timeOff.delete({ where: { id } }); // Send this value back from the function
} // End a code block

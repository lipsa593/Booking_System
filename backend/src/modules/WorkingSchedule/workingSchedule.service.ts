import prisma from "../../config/prisma.js"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
import type { // Load an imported value or module
  CreateWorkingScheduleInput, // Continue the simple backend code
  UpdateWorkingScheduleInput, // Continue the simple backend code
  WorkingScheduleQuery, // Continue the simple backend code
} from "../../types/workingSchedule.types.js"; // Continue the simple backend code
// Blank line
export async function createWorkingSchedule(data: CreateWorkingScheduleInput) { // Make this value available to other files
  return prisma.workingSchedule.create({ data }); // Send this value back from the function
} // End a code block
// Blank line
export async function getAllWorkingSchedules(query: WorkingScheduleQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const where = { // Store a value in a local variable
    ...(query.teamId && { teamId: Number(query.teamId) }), // Continue the simple backend code
    ...(query.dayOfWeek !== undefined && { dayOfWeek: Number(query.dayOfWeek) }), // Continue the simple backend code
  }; // Continue the simple backend code
  const [schedules, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.workingSchedule.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      include: { team: { select: { id: true, name: true } } }, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: [{ teamId: "asc" }, { dayOfWeek: "asc" }], // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.workingSchedule.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
  return { // Send this value back from the function
    schedules, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getWorkingScheduleById(id: number) { // Make this value available to other files
  return prisma.workingSchedule.findUnique({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    include: { team: { select: { id: true, name: true } } }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function updateWorkingSchedule(id: number, data: UpdateWorkingScheduleInput) { // Make this value available to other files
  const current = await prisma.workingSchedule.findUnique({ where: { id } }); // Store a value in a local variable
  if (!current) throw new AppError(404, "Working schedule not found"); // Run this code only when the condition is true
// Blank line
  const startTime = data.startTime ?? current.startTime; // Store a value in a local variable
  const endTime = data.endTime ?? current.endTime; // Store a value in a local variable
  if (startTime >= endTime) { // Run this code only when the condition is true
    throw new AppError(400, "endTime must be later than startTime"); // Stop and report an error
  } // End a code block
  return prisma.workingSchedule.update({ where: { id }, data }); // Send this value back from the function
} // End a code block
// Blank line
export async function deleteWorkingSchedule(id: number) { // Make this value available to other files
  return prisma.workingSchedule.delete({ where: { id } }); // Send this value back from the function
} // End a code block

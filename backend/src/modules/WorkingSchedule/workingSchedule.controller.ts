import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { // Load an imported value or module
  CreateWorkingScheduleInput, // Continue the simple backend code
  UpdateWorkingScheduleInput, // Continue the simple backend code
  WorkingScheduleQuery, // Continue the simple backend code
} from "../../types/workingSchedule.types.js"; // Continue the simple backend code
import { // Load an imported value or module
  parseId, // Continue the simple backend code
  requireBoolean, // Continue the simple backend code
  requireNonNegativeInteger, // Continue the simple backend code
  requirePositiveNumber, // Continue the simple backend code
  requireText, // Continue the simple backend code
} from "../../utils/request.js"; // Continue the simple backend code
import { // Load an imported value or module
  createWorkingSchedule, // Continue the simple backend code
  deleteWorkingSchedule, // Continue the simple backend code
  getAllWorkingSchedules, // Continue the simple backend code
  getWorkingScheduleById, // Continue the simple backend code
  updateWorkingSchedule, // Continue the simple backend code
} from "./workingSchedule.service.js"; // Continue the simple backend code
// Blank line
function getTime(value: unknown, fieldName: string): string { // Define a reusable function
  const time = requireText(value, fieldName); // Store a value in a local variable
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} must use HH:mm format`); // Stop and report an error
  } // End a code block
  return time; // Send this value back from the function
} // End a code block
// Blank line
function getScheduleData( // Define a reusable function
  body: CreateWorkingScheduleInput | UpdateWorkingScheduleInput, // Continue the simple backend code
  required: boolean, // Continue the simple backend code
): UpdateWorkingScheduleInput { // Continue the simple backend code
  const data: UpdateWorkingScheduleInput = {}; // Store a value in a local variable
  if (body.teamId !== undefined || required) data.teamId = requirePositiveNumber(body.teamId, "teamId"); // Run this code only when the condition is true
  if (body.dayOfWeek !== undefined || required) { // Run this code only when the condition is true
    const day = requireNonNegativeInteger(body.dayOfWeek, "dayOfWeek"); // Store a value in a local variable
    if (day > 6) throw new AppError(400, "dayOfWeek must be a number from 0 to 6"); // Run this code only when the condition is true
    data.dayOfWeek = day; // Continue the simple backend code
  } // End a code block
  if (body.startTime !== undefined || required) data.startTime = getTime(body.startTime, "startTime"); // Run this code only when the condition is true
  if (body.endTime !== undefined || required) data.endTime = getTime(body.endTime, "endTime"); // Run this code only when the condition is true
  if (body.isWorking !== undefined) data.isWorking = requireBoolean(body.isWorking, "isWorking"); // Run this code only when the condition is true
  if (data.startTime && data.endTime && data.startTime >= data.endTime) { // Run this code only when the condition is true
    throw new AppError(400, "endTime must be later than startTime"); // Stop and report an error
  } // End a code block
  return data; // Send this value back from the function
} // End a code block
// Blank line
function getScheduleQuery(request: Request): WorkingScheduleQuery { // Define a reusable function
  const { page, limit, teamId, dayOfWeek } = request.query; // Store a value in a local variable
  const query = { // Store a value in a local variable
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof teamId === "string" && { teamId }), // Continue the simple backend code
    ...(typeof dayOfWeek === "string" && { dayOfWeek }), // Continue the simple backend code
  }; // Continue the simple backend code
  if (query.teamId !== undefined) parseId(query.teamId); // Run this code only when the condition is true
  if (query.dayOfWeek !== undefined) { // Run this code only when the condition is true
    const day = Number(query.dayOfWeek); // Store a value in a local variable
    if (!Number.isInteger(day) || day < 0 || day > 6) throw new AppError(400, "dayOfWeek must be a number from 0 to 6"); // Run this code only when the condition is true
  } // End a code block
  return query; // Send this value back from the function
} // End a code block
// Blank line
export async function createWorkingScheduleHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getScheduleData((request.body ?? {}) as CreateWorkingScheduleInput, true) as CreateWorkingScheduleInput; // Store a value in a local variable
    response.status(201).json(await createWorkingSchedule(data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listWorkingSchedules(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    response.status(200).json(await getAllWorkingSchedules(getScheduleQuery(request))); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getWorkingSchedule(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const schedule = await getWorkingScheduleById(parseId(request.params.id)); // Store a value in a local variable
    if (!schedule) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Working schedule not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(schedule); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateWorkingScheduleHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getScheduleData((request.body ?? {}) as UpdateWorkingScheduleInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    response.status(200).json(await updateWorkingSchedule(parseId(request.params.id), data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteWorkingScheduleHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteWorkingSchedule(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block

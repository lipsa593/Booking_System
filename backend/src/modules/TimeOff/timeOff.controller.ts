import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { CreateTimeOffInput, TimeOffQuery, UpdateTimeOffInput } from "../../types/timeOff.types.js"; // Load an imported value or module
import { parseDate, parseId, parseOptionalText, requirePositiveNumber } from "../../utils/request.js"; // Load an imported value or module
import { createTimeOff, deleteTimeOff, getAllTimeOff, getTimeOffById, updateTimeOff } from "./timeOff.service.js"; // Load an imported value or module
// Blank line
function getTimeOffData(body: CreateTimeOffInput | UpdateTimeOffInput, required: boolean): UpdateTimeOffInput { // Define a reusable function
  const data: UpdateTimeOffInput = {}; // Store a value in a local variable
  if (body.teamId !== undefined || required) data.teamId = requirePositiveNumber(body.teamId, "teamId"); // Run this code only when the condition is true
  if (body.startDate !== undefined || required) { // Run this code only when the condition is true
    data.startDate = parseDate(String(body.startDate ?? ""), "startDate").toISOString(); // Continue the simple backend code
  } // End a code block
  if (body.endDate !== undefined || required) { // Run this code only when the condition is true
    data.endDate = parseDate(String(body.endDate ?? ""), "endDate").toISOString(); // Continue the simple backend code
  } // End a code block
  if (body.reason !== undefined) data.reason = parseOptionalText(body.reason, "reason"); // Run this code only when the condition is true
  const start = data.startDate ? new Date(data.startDate) : undefined; // Store a value in a local variable
  const end = data.endDate ? new Date(data.endDate) : undefined; // Store a value in a local variable
  if (start && end && end < start) throw new AppError(400, "endDate must be on or after startDate"); // Run this code only when the condition is true
  return data; // Send this value back from the function
} // End a code block
// Blank line
function getTimeOffQuery(request: Request): TimeOffQuery { // Define a reusable function
  const { page, limit, teamId, from, to } = request.query; // Store a value in a local variable
  const query = { // Store a value in a local variable
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof teamId === "string" && { teamId }), // Continue the simple backend code
    ...(typeof from === "string" && { from: parseDate(from, "from").toISOString() }), // Continue the simple backend code
    ...(typeof to === "string" && { to: parseDate(to, "to").toISOString() }), // Continue the simple backend code
  }; // Continue the simple backend code
  if (query.teamId !== undefined) parseId(query.teamId); // Run this code only when the condition is true
  return query; // Send this value back from the function
} // End a code block
// Blank line
export async function createTimeOffHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getTimeOffData((request.body ?? {}) as CreateTimeOffInput, true) as CreateTimeOffInput; // Store a value in a local variable
    response.status(201).json(await createTimeOff(data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listTimeOff(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    response.status(200).json(await getAllTimeOff(getTimeOffQuery(request))); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getTimeOff(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const timeOff = await getTimeOffById(parseId(request.params.id)); // Store a value in a local variable
    if (!timeOff) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Time off not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(timeOff); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateTimeOffHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getTimeOffData((request.body ?? {}) as UpdateTimeOffInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    response.status(200).json(await updateTimeOff(parseId(request.params.id), data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteTimeOffHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteTimeOff(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block

import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { BookingQuery, BookingStatus, CreateBookingInput, UpdateBookingInput } from "../../types/booking.types.js"; // Load an imported value or module
import { parseId, parseDate, parseOptionalText, requirePositiveNumber } from "../../utils/request.js"; // Load an imported value or module
import { // Load an imported value or module
  createBooking, // Continue the simple backend code
  deleteBooking, // Continue the simple backend code
  getAllBookings, // Continue the simple backend code
  getBookingById, // Continue the simple backend code
  updateBooking, // Continue the simple backend code
} from "./booking.service.js"; // Continue the simple backend code
// Blank line
const statuses: BookingStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]; // Store a value in a local variable
// Blank line
function getBookingStatus(value: unknown): BookingStatus | undefined { // Define a reusable function
  if (value === undefined) return undefined; // Run this code only when the condition is true
  if (typeof value !== "string" || !statuses.includes(value as BookingStatus)) { // Run this code only when the condition is true
    throw new AppError(400, "status must be PENDING, CONFIRMED, COMPLETED, or CANCELLED"); // Stop and report an error
  } // End a code block
  return value as BookingStatus; // Send this value back from the function
} // End a code block
// Blank line
function readBookingData(body: CreateBookingInput | UpdateBookingInput, required: boolean): UpdateBookingInput { // Define a reusable function
  const data: UpdateBookingInput = {}; // Store a value in a local variable
  if (body.userId !== undefined || required) data.userId = requirePositiveNumber(body.userId, "userId"); // Run this code only when the condition is true
  if (body.teamId !== undefined || required) data.teamId = requirePositiveNumber(body.teamId, "teamId"); // Run this code only when the condition is true
  if (body.serviceId !== undefined || required) data.serviceId = requirePositiveNumber(body.serviceId, "serviceId"); // Run this code only when the condition is true
  if (body.bookingDate !== undefined || required) data.bookingDate = parseDate(String(body.bookingDate ?? ""), "bookingDate").toISOString(); // Run this code only when the condition is true
  if (body.startTime !== undefined || required) data.startTime = parseDate(String(body.startTime ?? ""), "startTime").toISOString(); // Run this code only when the condition is true
  if (body.endTime !== undefined || required) data.endTime = parseDate(String(body.endTime ?? ""), "endTime").toISOString(); // Run this code only when the condition is true
  if (body.totalPrice !== undefined && (typeof body.totalPrice !== "number" || body.totalPrice < 0)) { // Run this code only when the condition is true
    throw new AppError(400, "totalPrice must be a positive number"); // Stop and report an error
  } // End a code block
  if (body.notes !== undefined) data.notes = parseOptionalText(body.notes, "notes"); // Run this code only when the condition is true
  if (body.status !== undefined) data.status = getBookingStatus(body.status)!; // Run this code only when the condition is true
  return data; // Send this value back from the function
} // End a code block
// Blank line
function getBookingQuery(request: Request): BookingQuery { // Define a reusable function
  const { page, limit, userId, teamId, serviceId, status, from, to } = request.query; // Store a value in a local variable
  return { // Send this value back from the function
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof userId === "string" && { userId }), // Continue the simple backend code
    ...(typeof teamId === "string" && { teamId }), // Continue the simple backend code
    ...(typeof serviceId === "string" && { serviceId }), // Continue the simple backend code
    ...(typeof status === "string" && { status: getBookingStatus(status)! }), // Continue the simple backend code
    ...(typeof from === "string" && { from }), // Continue the simple backend code
    ...(typeof to === "string" && { to }), // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function createBookingHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = readBookingData((request.body ?? {}) as CreateBookingInput, true) as CreateBookingInput; // Store a value in a local variable
    response.status(201).json(await createBooking(data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listBookings(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const query = getBookingQuery(request); // Store a value in a local variable
    for (const [field, value] of [["userId", query.userId], ["teamId", query.teamId], ["serviceId", query.serviceId]] as const) { // Repeat this code for items or numbers
      if (value !== undefined) parseId(value); // Run this code only when the condition is true
    } // End a code block
    response.status(200).json(await getAllBookings(query)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getBooking(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const booking = await getBookingById(parseId(request.params.id)); // Store a value in a local variable
    if (!booking) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Booking not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(booking); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateBookingHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = readBookingData((request.body ?? {}) as UpdateBookingInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    response.status(200).json(await updateBooking(parseId(request.params.id), data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteBookingHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteBooking(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block

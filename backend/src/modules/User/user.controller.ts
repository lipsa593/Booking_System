import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { CreateUserInput, UpdateUserInput, UserQuery, UserRole } from "../../types/user.types.js"; // Load an imported value or module
import { parseBoolean, parseId, parseOptionalText, requireBoolean, requireText } from "../../utils/request.js"; // Load an imported value or module
import { createUser, deleteUser, getAllUsers, getUserById, updateUser } from "./user.service.js"; // Load an imported value or module
// Blank line
const userRoles: UserRole[] = ["CUSTOMER", "ADMIN", "THERAPIST"]; // Store a value in a local variable
// Blank line
function readRole(value: unknown): UserRole | undefined { // Define a reusable function
  if (value === undefined) return undefined; // Run this code only when the condition is true
  if (typeof value !== "string" || !userRoles.includes(value as UserRole)) { // Run this code only when the condition is true
    throw new AppError(400, "role must be CUSTOMER, ADMIN, or THERAPIST"); // Stop and report an error
  } // End a code block
  return value as UserRole; // Send this value back from the function
} // End a code block
// Blank line
function readEmail(value: unknown): string { // Define a reusable function
  const email = requireText(value, "email").toLowerCase(); // Store a value in a local variable
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { // Run this code only when the condition is true
    throw new AppError(400, "email must be a valid email address"); // Stop and report an error
  } // End a code block
  return email; // Send this value back from the function
} // End a code block
// Blank line
function readPassword(value: unknown): string { // Define a reusable function
  const password = requireText(value, "password"); // Store a value in a local variable
  if (password.length < 8) throw new AppError(400, "password must be at least 8 characters"); // Run this code only when the condition is true
  return password; // Send this value back from the function
} // End a code block
// Blank line
function getUserQuery(request: Request): UserQuery { // Define a reusable function
  const { search, page, limit, role, isActive } = request.query; // Store a value in a local variable
  return { // Send this value back from the function
    ...(typeof search === "string" && { search }), // Continue the simple backend code
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof role === "string" && { role: readRole(role)! }), // Continue the simple backend code
    ...(typeof isActive === "string" && { isActive }), // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
function getUserData(body: CreateUserInput | UpdateUserInput, required: boolean): UpdateUserInput { // Define a reusable function
  const data: UpdateUserInput = {}; // Store a value in a local variable
  if (body.name !== undefined || required) data.name = requireText(body.name, "name"); // Run this code only when the condition is true
  if (body.email !== undefined || required) data.email = readEmail(body.email); // Run this code only when the condition is true
  if (body.password !== undefined || required) data.password = readPassword(body.password); // Run this code only when the condition is true
  if (body.phone !== undefined) data.phone = parseOptionalText(body.phone, "phone"); // Run this code only when the condition is true
  if (body.role !== undefined) data.role = readRole(body.role)!; // Run this code only when the condition is true
  if (body.isActive !== undefined) data.isActive = requireBoolean(body.isActive, "isActive"); // Run this code only when the condition is true
  return data; // Send this value back from the function
} // End a code block
// Blank line
export async function createUserHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getUserData((request.body ?? {}) as CreateUserInput, true) as CreateUserInput; // Store a value in a local variable
    response.status(201).json(await createUser(data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listUsers(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const query = getUserQuery(request); // Store a value in a local variable
    parseBoolean(query.isActive, "isActive"); // Continue the simple backend code
    response.status(200).json(await getAllUsers(query)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getUser(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const user = await getUserById(parseId(request.params.id)); // Store a value in a local variable
    if (!user) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "User not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(user); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateUserHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getUserData((request.body ?? {}) as UpdateUserInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    response.status(200).json(await updateUser(parseId(request.params.id), data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteUserHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteUser(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block

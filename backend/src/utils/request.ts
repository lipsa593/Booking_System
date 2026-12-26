import type { PageOptions } from "../types/common.types.js"; // Load an imported value or module
import { AppError } from "../errors/AppError.js"; // Load an imported value or module
// Blank line
export function parseId(value: string | string[] | undefined): number { // Make this value available to other files
  if (typeof value !== "string") { // Run this code only when the condition is true
    throw new AppError(400, "A valid id is required"); // Stop and report an error
  } // End a code block
  const id = Number(value); // Store a value in a local variable
  if (!Number.isInteger(id) || id < 1) { // Run this code only when the condition is true
    throw new AppError(400, "A valid id is required"); // Stop and report an error
  } // End a code block
  return id; // Send this value back from the function
} // End a code block
// Blank line
export function requirePositiveNumber(value: unknown, fieldName: string): number { // Make this value available to other files
  const number = typeof value === "number" ? value : Number(value); // Store a value in a local variable
  if (!Number.isFinite(number) || number < 1) { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} must be a positive number`); // Stop and report an error
  } // End a code block
  return number; // Send this value back from the function
} // End a code block
// Blank line
export function requireNonNegativeInteger(value: unknown, fieldName: string): number { // Make this value available to other files
  const number = typeof value === "number" ? value : Number(value); // Store a value in a local variable
  if (!Number.isInteger(number) || number < 0) { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} must be a non-negative whole number`); // Stop and report an error
  } // End a code block
  return number; // Send this value back from the function
} // End a code block
// Blank line
export function requireBoolean(value: unknown, fieldName: string): boolean { // Make this value available to other files
  if (typeof value !== "boolean") { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} must be true or false`); // Stop and report an error
  } // End a code block
  return value; // Send this value back from the function
} // End a code block
// Blank line
export function parsePagination(pageValue?: string, limitValue?: string): PageOptions { // Make this value available to other files
  const page = pageValue === undefined ? 1 : Number(pageValue); // Store a value in a local variable
  const limit = limitValue === undefined ? 10 : Number(limitValue); // Store a value in a local variable
// Blank line
  if (!Number.isInteger(page) || page < 1) { // Run this code only when the condition is true
    throw new AppError(400, "page must be a positive integer"); // Stop and report an error
  } // End a code block
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) { // Run this code only when the condition is true
    throw new AppError(400, "limit must be an integer between 1 and 100"); // Stop and report an error
  } // End a code block
// Blank line
  return { page, limit }; // Send this value back from the function
} // End a code block
// Blank line
export function parseBoolean(value: string | undefined, fieldName: string): boolean | undefined { // Make this value available to other files
  if (value === undefined) return undefined; // Run this code only when the condition is true
  if (value === "true") return true; // Run this code only when the condition is true
  if (value === "false") return false; // Run this code only when the condition is true
  throw new AppError(400, `${fieldName} must be true or false`); // Stop and report an error
} // End a code block
// Blank line
export function parseDate(value: string, fieldName: string): Date { // Make this value available to other files
  const date = new Date(value); // Store a value in a local variable
  if (Number.isNaN(date.getTime())) { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} must be a valid date`); // Stop and report an error
  } // End a code block
  return date; // Send this value back from the function
} // End a code block
// Blank line
export function requireText(value: unknown, fieldName: string): string { // Make this value available to other files
  if (typeof value !== "string" || value.trim().length === 0) { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} is required`); // Stop and report an error
  } // End a code block
  return value.trim(); // Send this value back from the function
} // End a code block
// Blank line
export function parseOptionalText(value: unknown, fieldName: string): string | null { // Make this value available to other files
  if (value === null) return null; // Run this code only when the condition is true
  if (typeof value !== "string") { // Run this code only when the condition is true
    throw new AppError(400, `${fieldName} must be text`); // Stop and report an error
  } // End a code block
  return value.trim(); // Send this value back from the function
} // End a code block

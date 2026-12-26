import type { ErrorRequestHandler, RequestHandler } from "express"; // Load an imported value or module
import { Prisma } from "../generated/prisma/client.js"; // Load an imported value or module
import { AppError } from "../errors/AppError.js"; // Load an imported value or module
// Blank line
export const notFoundHandler: RequestHandler = (_req, _res, next) => { // Make this value available to other files
  next(new AppError(404, "Route not found")); // Continue the simple backend code
}; // Continue the simple backend code
// Blank line
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => { // Make this value available to other files
  if (res.headersSent) { // Run this code only when the condition is true
    next(error); // Continue the simple backend code
    return; // Continue the simple backend code
  } // End a code block
// Blank line
  let statusCode = 500; // Store a value that may change
  let message = "Internal server error"; // Store a value that may change
// Blank line
  if (error instanceof AppError) { // Run this code only when the condition is true
    statusCode = error.statusCode; // Continue the simple backend code
    message = error.message; // Continue the simple backend code
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) { // End the previous block and start an alternative
    if (error.code === "P2002") { // Run this code only when the condition is true
      statusCode = 409; // Continue the simple backend code
      message = "A record with the provided value already exists"; // Continue the simple backend code
    } else if (error.code === "P2025") { // End the previous block and start an alternative
      statusCode = 404; // Continue the simple backend code
      message = "The requested record was not found"; // Continue the simple backend code
    } else if (error.code === "P2003") { // End the previous block and start an alternative
      statusCode = 409; // Continue the simple backend code
      message = "The operation conflicts with a related record"; // Continue the simple backend code
    } // End a code block
  } else if (error instanceof Prisma.PrismaClientValidationError) { // End the previous block and start an alternative
    statusCode = 400; // Continue the simple backend code
    message = "The request contains invalid data"; // Continue the simple backend code
  } else if ( // End the previous block and start an alternative
    error instanceof Error && // Continue the simple backend code
    "status" in error && // Continue the simple backend code
    typeof error.status === "number" && // Continue the simple backend code
    error.status >= 400 && // Continue the simple backend code
    error.status < 500 // Continue the simple backend code
  ) { // Continue the simple backend code
    statusCode = error.status; // Continue the simple backend code
    message = error.message; // Continue the simple backend code
  } // End a code block
// Blank line
  if (statusCode >= 500) { // Run this code only when the condition is true
    console.error(error); // Continue the simple backend code
  } // End a code block
// Blank line
  const body: { success: false; message: string; stack?: string } = { // Store a value in a local variable
    success: false, // Continue the simple backend code
    message, // Continue the simple backend code
  }; // Continue the simple backend code
// Blank line
  if (process.env.NODE_ENV !== "production" && error instanceof Error && error.stack) { // Run this code only when the condition is true
    body.stack = error.stack; // Continue the simple backend code
  } // End a code block
// Blank line
  res.status(statusCode).json(body); // Continue the simple backend code
}; // Continue the simple backend code

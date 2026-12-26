export class AppError extends Error { // Make this value available to other files
  readonly statusCode: number; // Continue the simple backend code
// Blank line
  constructor(statusCode: number, message: string) { // Continue the simple backend code
    super(message); // Continue the simple backend code
    this.name = "AppError"; // Continue the simple backend code
    this.statusCode = statusCode; // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line

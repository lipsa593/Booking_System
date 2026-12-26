// This file provides simple Zod validation middleware for Express routes.
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodError, type ZodType } from "zod";
import { AppError } from "../errors/AppError.js";

// Choose whether the request body, query, or parameters should be checked.
export function validate(schema: ZodType, source: "body" | "query" | "params"): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction) => {
    try {
      // Parse and validate the selected request part.
      const result = schema.parse(request[source]);

      // Put validated body data back on the request.
      if (source === "body") {
        request.body = result;
      }

      // Continue if validation succeeds.
      next();
    } catch (error) {
      // Convert Zod errors into the application's normal 400 error.
      if (error instanceof ZodError) {
        const message = error.issues.map((issue) => issue.message).join(", ");
        next(new AppError(400, message));
        return;
      }

      // Send other errors to the normal error handler.
      next(error);
    }
  };
}

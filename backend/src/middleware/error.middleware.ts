import type { ErrorRequestHandler, RequestHandler } from "express";
import { Prisma } from "../generated/prisma/client.js";
import { AppError } from "../errors/AppError.js";

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, "Route not found"));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = "Internal server error";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      statusCode = 409;
      message = "A record with the provided value already exists";
    } else if (error.code === "P2025") {
      statusCode = 404;
      message = "The requested record was not found";
    } else if (error.code === "P2003") {
      statusCode = 409;
      message = "The operation conflicts with a related record";
    }
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "The request contains invalid data";
  } else if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500
  ) {
    statusCode = error.status;
    message = error.message;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const body: { success: false; message: string; stack?: string } = {
    success: false,
    message,
  };

  if (process.env.NODE_ENV !== "production" && error instanceof Error && error.stack) {
    body.stack = error.stack;
  }

  res.status(statusCode).json(body);
};

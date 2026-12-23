import type { PageOptions } from "../types/common.types.js";
import { AppError } from "../errors/AppError.js";

export function parseId(value: string | string[] | undefined): number {
  if (typeof value !== "string") {
    throw new AppError(400, "A valid id is required");
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(400, "A valid id is required");
  }
  return id;
}

export function requirePositiveNumber(value: unknown, fieldName: string): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number) || number < 1) {
    throw new AppError(400, `${fieldName} must be a positive number`);
  }
  return number;
}

export function requireNonNegativeInteger(value: unknown, fieldName: string): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new AppError(400, `${fieldName} must be a non-negative whole number`);
  }
  return number;
}

export function requireBoolean(value: unknown, fieldName: string): boolean {
  if (typeof value !== "boolean") {
    throw new AppError(400, `${fieldName} must be true or false`);
  }
  return value;
}

export function parsePagination(pageValue?: string, limitValue?: string): PageOptions {
  const page = pageValue === undefined ? 1 : Number(pageValue);
  const limit = limitValue === undefined ? 10 : Number(limitValue);

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError(400, "page must be a positive integer");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError(400, "limit must be an integer between 1 and 100");
  }

  return { page, limit };
}

export function parseBoolean(value: string | undefined, fieldName: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new AppError(400, `${fieldName} must be true or false`);
}

export function parseDate(value: string, fieldName: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(400, `${fieldName} must be a valid date`);
  }
  return date;
}

export function requireText(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new AppError(400, `${fieldName} is required`);
  }
  return value.trim();
}

export function parseOptionalText(value: unknown, fieldName: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new AppError(400, `${fieldName} must be text`);
  }
  return value.trim();
}

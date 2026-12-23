import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { CreateUserInput, UpdateUserInput, UserQuery, UserRole } from "../../types/user.types.js";
import { parseBoolean, parseId, parseOptionalText, requireBoolean, requireText } from "../../utils/request.js";
import { createUser, deleteUser, getAllUsers, getUserById, updateUser } from "./user.service.js";

const userRoles: UserRole[] = ["CUSTOMER", "ADMIN", "THERAPIST"];

function readRole(value: unknown): UserRole | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !userRoles.includes(value as UserRole)) {
    throw new AppError(400, "role must be CUSTOMER, ADMIN, or THERAPIST");
  }
  return value as UserRole;
}

function readEmail(value: unknown): string {
  const email = requireText(value, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, "email must be a valid email address");
  }
  return email;
}

function readPassword(value: unknown): string {
  const password = requireText(value, "password");
  if (password.length < 8) throw new AppError(400, "password must be at least 8 characters");
  return password;
}

function getUserQuery(request: Request): UserQuery {
  const { search, page, limit, role, isActive } = request.query;
  return {
    ...(typeof search === "string" && { search }),
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof role === "string" && { role: readRole(role)! }),
    ...(typeof isActive === "string" && { isActive }),
  };
}

function getUserData(body: CreateUserInput | UpdateUserInput, required: boolean): UpdateUserInput {
  const data: UpdateUserInput = {};
  if (body.name !== undefined || required) data.name = requireText(body.name, "name");
  if (body.email !== undefined || required) data.email = readEmail(body.email);
  if (body.password !== undefined || required) data.password = readPassword(body.password);
  if (body.phone !== undefined) data.phone = parseOptionalText(body.phone, "phone");
  if (body.role !== undefined) data.role = readRole(body.role)!;
  if (body.isActive !== undefined) data.isActive = requireBoolean(body.isActive, "isActive");
  return data;
}

export async function createUserHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getUserData((request.body ?? {}) as CreateUserInput, true) as CreateUserInput;
    response.status(201).json(await createUser(data));
  } catch (error) {
    next(error);
  }
}

export async function listUsers(request: Request, response: Response, next: NextFunction) {
  try {
    const query = getUserQuery(request);
    parseBoolean(query.isActive, "isActive");
    response.status(200).json(await getAllUsers(query));
  } catch (error) {
    next(error);
  }
}

export async function getUser(request: Request, response: Response, next: NextFunction) {
  try {
    const user = await getUserById(parseId(request.params.id));
    if (!user) {
      response.status(404).json({ success: false, message: "User not found" });
      return;
    }
    response.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateUserHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getUserData((request.body ?? {}) as UpdateUserInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    response.status(200).json(await updateUser(parseId(request.params.id), data));
  } catch (error) {
    next(error);
  }
}

export async function deleteUserHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteUser(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
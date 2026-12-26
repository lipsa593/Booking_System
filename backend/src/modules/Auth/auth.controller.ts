// This file handles login HTTP requests.
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../errors/AppError.js";
import { login } from "./auth.service.js";
import { createStaff, signup } from "./auth.service.js";
import type { AuthRole } from "../../middleware/auth.middleware.js";

export async function loginHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await login(request.body.email, request.body.password, request.body.role as AuthRole | undefined);
    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function roleLoginHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const roleValue = request.params.role;
    const role = typeof roleValue === "string" ? roleValue.toUpperCase() : "";
    if (role !== "ADMIN" && role !== "STAFF" && role !== "USER") {
      throw new AppError(400, "Role must be admin, staff, or user");
    }
    const accountRole: AuthRole = role === "ADMIN" ? "ADMIN" : role === "STAFF" ? "THERAPIST" : "CUSTOMER";
    const result = await login(request.body.email, request.body.password, accountRole);
    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function signupHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await signup(request.body.name, request.body.email, request.body.password, request.body.phone);
    response.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createStaffHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await createStaff(
      request.body.name,
      request.body.email,
      request.body.password,
      request.body.specialization,
      request.body.profileImage,
      request.body.isAvailable,
    );
    response.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

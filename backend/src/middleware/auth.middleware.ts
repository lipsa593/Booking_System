// This file checks JWT login tokens and user roles.
import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";

// Roles used in this application.
export type AuthRole = "CUSTOMER" | "ADMIN" | "THERAPIST";

// User information saved on a request after successful authentication.
export interface AuthUser {
  id: number;
  role: AuthRole;
}

// Extend Express requests with the logged-in user.
declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

// Read the JWT secret from the environment.
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new AppError(500, "JWT_SECRET must be set to at least 32 characters");
  }
  return secret;
}

// Sign a login token for a user.
export function signAuthToken(user: AuthUser): string {
  return jwt.sign(
    { role: user.role },
    getJwtSecret(),
    { subject: String(user.id), expiresIn: "8h" },
  );
}

// Check whether the request has a valid JWT.
export const authenticate: RequestHandler = async (request: Request, _response: Response, next: NextFunction) => {
  try {
    const header = request.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError(401, "Login token is required");
    }

    const token = header.slice("Bearer ".length);
    const decoded = jwt.verify(token, getJwtSecret());
    if (typeof decoded === "string") {
      throw new AppError(401, "Invalid login token");
    }

    const payload = decoded as JwtPayload;
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId < 1) {
      throw new AppError(401, "Invalid login token");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, isActive: true },
    });
    if (!user || !user.isActive) {
      throw new AppError(401, "User account is unavailable");
    }
    if (payload.role !== user.role) {
      throw new AppError(401, "Login token role is invalid");
    }

    request.authUser = { id: user.id, role: user.role as AuthRole };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      next(new AppError(401, "Invalid or expired login token"));
      return;
    }
    next(error);
  }
};

// Allow only requests from the provided roles.
export function authorize(...roles: AuthRole[]): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.authUser || !roles.includes(request.authUser.role)) {
      next(new AppError(403, "You do not have permission to perform this action"));
      return;
    }
    next();
  };
}

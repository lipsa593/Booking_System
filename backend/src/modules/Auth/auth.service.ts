// This file checks login details and creates JWT login tokens.
import { scryptSync, timingSafeEqual } from "node:crypto";
import prisma from "../../config/prisma.js";
import { AppError } from "../../errors/AppError.js";
import { signAuthToken, type AuthRole } from "../../middleware/auth.middleware.js";
import { createUser } from "../User/user.service.js";
import { hashPassword } from "../User/user.service.js";

// Check a password against the stored salt and hash.
function passwordMatches(password: string, storedPassword: string): boolean {
  const parts = storedPassword.split(":");
  if (parts.length !== 2) return false;
  const salt = parts[0];
  const storedHash = parts[1];
  if (!salt || !storedHash) return false;
  const calculatedHash = scryptSync(password, salt, 64);
  const expectedHash = Buffer.from(storedHash, "hex");
  if (expectedHash.length !== calculatedHash.length) return false;
  return timingSafeEqual(calculatedHash, expectedHash);
}

// Log in a user and optionally require an application role.
export async function login(email: string, password: string, requiredRole?: AuthRole) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !user.isActive || !passwordMatches(password, user.password)) {
    throw new AppError(401, "Email or password is incorrect");
  }

  const userRole = user.role as AuthRole;
  if (requiredRole && userRole !== requiredRole) {
    throw new AppError(403, `This account cannot sign in to the ${requiredRole.toLowerCase()} area`);
  }

  const authUser = { id: user.id, role: userRole };
  return {
    token: signAuthToken(authUser),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: userRole,
    },
  };
}

// Create a normal customer account for public signup.
export async function signup(name: string, email: string, password: string, phone?: string | null) {
  const user = await createUser({
    name,
    email,
    password,
    ...(phone !== undefined && { phone }),
    role: "CUSTOMER",
  });

  return login(email, password);
}

// Create a therapist account and its team profile together.
export async function createStaff(
  name: string,
  email: string,
  password: string | undefined,
  specialization?: string | null,
  profileImage?: string | null,
  isAvailable?: boolean,
) {
  const staffPassword = password ?? process.env.DEFAULT_STAFF_PASSWORD ?? "Staff@123";
  const user = await createUser({
    name,
    email,
    password: staffPassword,
    role: "THERAPIST",
  });

  const team = await prisma.team.create({
    data: {
      userId: user.id,
      name,
      ...(specialization !== undefined && { specialization }),
      ...(profileImage !== undefined && { profileImage }),
      ...(isAvailable !== undefined && { isAvailable }),
    },
  });

  return { user, team, defaultPassword: staffPassword };
}

// Create the default administrator once when the server starts.
export async function ensureDefaultAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@mysahouse.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "Admin@123";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (!existing) {
    await prisma.user.create({
      data: {
        name: "Administrator",
        email,
        password: hashPassword(password),
        role: "ADMIN",
      },
    });
  }
}

import { randomBytes, scryptSync } from "node:crypto"; // Load an imported value or module
import prisma from "../../config/prisma.js"; // Load an imported value or module
import type { CreateUserInput, UpdateUserInput, UserQuery } from "../../types/user.types.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
// Blank line
const publicUserFields = { // Store a value in a local variable
  id: true, // Continue the simple backend code
  name: true, // Continue the simple backend code
  email: true, // Continue the simple backend code
  phone: true, // Continue the simple backend code
  role: true, // Continue the simple backend code
  isActive: true, // Continue the simple backend code
  createdAt: true, // Continue the simple backend code
  updatedAt: true, // Continue the simple backend code
}; // Continue the simple backend code
// Blank line
export function hashPassword(password: string): string { // Define a reusable function
  const salt = randomBytes(16).toString("hex"); // Store a value in a local variable
  const hash = scryptSync(password, salt, 64).toString("hex"); // Store a value in a local variable
  return `${salt}:${hash}`; // Send this value back from the function
} // End a code block
// Blank line
export async function createUser(data: CreateUserInput) { // Make this value available to other files
  return prisma.user.create({ // Send this value back from the function
    data: { // Continue the simple backend code
      name: data.name, // Continue the simple backend code
      email: data.email.toLowerCase(), // Continue the simple backend code
      password: hashPassword(data.password), // Continue the simple backend code
      ...(data.phone !== undefined && { phone: data.phone }), // Continue the simple backend code
      ...(data.role !== undefined && { role: data.role }), // Continue the simple backend code
      ...(data.isActive !== undefined && { isActive: data.isActive }), // Continue the simple backend code
    }, // Continue the simple backend code
    select: publicUserFields, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function getAllUsers(query: UserQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const where = { // Store a value in a local variable
    ...(query.search && { // Continue the simple backend code
      OR: [ // Continue the simple backend code
        { name: { contains: query.search, mode: "insensitive" as const } }, // Continue the simple backend code
        { email: { contains: query.search, mode: "insensitive" as const } }, // Continue the simple backend code
      ], // Continue the simple backend code
    }), // Continue the simple backend code
    ...(query.role && { role: query.role }), // Continue the simple backend code
    ...(query.isActive !== undefined && { isActive: query.isActive === "true" }), // Continue the simple backend code
  }; // Continue the simple backend code
  const [users, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.user.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      select: publicUserFields, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { createdAt: "desc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.user.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
  return { // Send this value back from the function
    users, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getUserById(id: number) { // Make this value available to other files
  return prisma.user.findUnique({ where: { id }, select: publicUserFields }); // Send this value back from the function
} // End a code block
// Blank line
export async function updateUser(id: number, data: UpdateUserInput) { // Make this value available to other files
  return prisma.user.update({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    data: { // Continue the simple backend code
      ...(data.name !== undefined && { name: data.name }), // Continue the simple backend code
      ...(data.email !== undefined && { email: data.email.toLowerCase() }), // Continue the simple backend code
      ...(data.password !== undefined && { password: hashPassword(data.password) }), // Continue the simple backend code
      ...(data.phone !== undefined && { phone: data.phone }), // Continue the simple backend code
      ...(data.role !== undefined && { role: data.role }), // Continue the simple backend code
      ...(data.isActive !== undefined && { isActive: data.isActive }), // Continue the simple backend code
    }, // Continue the simple backend code
    select: publicUserFields, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function deleteUser(id: number) { // Make this value available to other files
  return prisma.user.delete({ where: { id }, select: publicUserFields }); // Send this value back from the function
} // End a code block

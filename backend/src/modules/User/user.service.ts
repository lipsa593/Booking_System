import { randomBytes, scryptSync } from "node:crypto";
import prisma from "../../config/prisma.js";
import type { CreateUserInput, UpdateUserInput, UserQuery } from "../../types/user.types.js";
import { parsePagination } from "../../utils/request.js";

const publicUserFields = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export async function createUser(data: CreateUserInput) {
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashPassword(data.password),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.role !== undefined && { role: data.role }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
    select: publicUserFields,
  });
}

export async function getAllUsers(query: UserQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const where = {
    ...(query.search && {
      OR: [
        { name: { contains: query.search, mode: "insensitive" as const } },
        { email: { contains: query.search, mode: "insensitive" as const } },
      ],
    }),
    ...(query.role && { role: query.role }),
    ...(query.isActive !== undefined && { isActive: query.isActive === "true" }),
  };
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: publicUserFields,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);
  return {
    users,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getUserById(id: number) {
  return prisma.user.findUnique({ where: { id }, select: publicUserFields });
}

export async function updateUser(id: number, data: UpdateUserInput) {
  return prisma.user.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email.toLowerCase() }),
      ...(data.password !== undefined && { password: hashPassword(data.password) }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.role !== undefined && { role: data.role }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
    select: publicUserFields,
  });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id }, select: publicUserFields });
}
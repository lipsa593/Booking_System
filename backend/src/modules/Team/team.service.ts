import prisma from "../../config/prisma.js";
import type { CreateTeamInput, TeamQuery, UpdateTeamInput } from "../../types/team.types.js";
import { parsePagination } from "../../utils/request.js";

const safeUserFields = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
};

export async function createTeamMember(data: CreateTeamInput) {
  return prisma.team.create({
    data: {
      userId: data.userId,
      name: data.name,
      ...(data.specialization !== undefined && { specialization: data.specialization }),
      ...(data.experience !== undefined && { experience: data.experience }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.profileImage !== undefined && { profileImage: data.profileImage }),
      ...(data.isAvailable !== undefined && { isAvailable: data.isAvailable }),
    },
    include: { user: { select: safeUserFields } },
  });
}

export async function getAllTeamMembers(query: TeamQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const where = {
    ...(query.search && {
      name: { contains: query.search, mode: "insensitive" as const },
    }),
    ...(query.isAvailable !== undefined && { isAvailable: query.isAvailable === "true" }),
  };
  const [team, total] = await prisma.$transaction([
    prisma.team.findMany({
      where,
      include: { user: { select: safeUserFields } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.team.count({ where }),
  ]);
  return {
    team,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getTeamMemberById(id: number) {
  return prisma.team.findUnique({
    where: { id },
    include: { user: { select: safeUserFields } },
  });
}

export async function updateTeamMember(id: number, data: UpdateTeamInput) {
  return prisma.team.update({
    where: { id },
    data: {
      ...(data.userId !== undefined && { userId: data.userId }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.specialization !== undefined && { specialization: data.specialization }),
      ...(data.experience !== undefined && { experience: data.experience }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.profileImage !== undefined && { profileImage: data.profileImage }),
      ...(data.isAvailable !== undefined && { isAvailable: data.isAvailable }),
    },
    include: { user: { select: safeUserFields } },
  });
}

export async function deleteTeamMember(id: number) {
  return prisma.team.delete({ where: { id } });
}
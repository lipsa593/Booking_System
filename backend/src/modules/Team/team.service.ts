import prisma from "../../config/prisma.js"; // Load an imported value or module
import type { CreateTeamInput, TeamQuery, UpdateTeamInput } from "../../types/team.types.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
// Blank line
const safeUserFields = { // Store a value in a local variable
  id: true, // Continue the simple backend code
  name: true, // Continue the simple backend code
  email: true, // Continue the simple backend code
  phone: true, // Continue the simple backend code
  role: true, // Continue the simple backend code
  isActive: true, // Continue the simple backend code
}; // Continue the simple backend code
// Blank line
export async function createTeamMember(data: CreateTeamInput) { // Make this value available to other files
  return prisma.team.create({ // Send this value back from the function
    data: { // Continue the simple backend code
      userId: data.userId, // Continue the simple backend code
      name: data.name, // Continue the simple backend code
      ...(data.specialization !== undefined && { specialization: data.specialization }), // Continue the simple backend code
      ...(data.experience !== undefined && { experience: data.experience }), // Continue the simple backend code
      ...(data.bio !== undefined && { bio: data.bio }), // Continue the simple backend code
      ...(data.profileImage !== undefined && { profileImage: data.profileImage }), // Continue the simple backend code
      ...(data.isAvailable !== undefined && { isAvailable: data.isAvailable }), // Continue the simple backend code
    }, // Continue the simple backend code
    include: { user: { select: safeUserFields } }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function getAllTeamMembers(query: TeamQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const where = { // Store a value in a local variable
    ...(query.search && { // Continue the simple backend code
      name: { contains: query.search, mode: "insensitive" as const }, // Continue the simple backend code
    }), // Continue the simple backend code
    ...(query.isAvailable !== undefined && { isAvailable: query.isAvailable === "true" }), // Continue the simple backend code
  }; // Continue the simple backend code
  const [team, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.team.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      include: { user: { select: safeUserFields } }, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { createdAt: "desc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.team.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
  return { // Send this value back from the function
    team, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getTeamMemberById(id: number) { // Make this value available to other files
  return prisma.team.findUnique({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    include: { user: { select: safeUserFields } }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function updateTeamMember(id: number, data: UpdateTeamInput) { // Make this value available to other files
  return prisma.team.update({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    data: { // Continue the simple backend code
      ...(data.userId !== undefined && { userId: data.userId }), // Continue the simple backend code
      ...(data.name !== undefined && { name: data.name }), // Continue the simple backend code
      ...(data.specialization !== undefined && { specialization: data.specialization }), // Continue the simple backend code
      ...(data.experience !== undefined && { experience: data.experience }), // Continue the simple backend code
      ...(data.bio !== undefined && { bio: data.bio }), // Continue the simple backend code
      ...(data.profileImage !== undefined && { profileImage: data.profileImage }), // Continue the simple backend code
      ...(data.isAvailable !== undefined && { isAvailable: data.isAvailable }), // Continue the simple backend code
    }, // Continue the simple backend code
    include: { user: { select: safeUserFields } }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function deleteTeamMember(id: number) { // Make this value available to other files
  return prisma.team.delete({ where: { id } }); // Send this value back from the function
} // End a code block

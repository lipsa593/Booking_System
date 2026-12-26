import prisma from "../../config/prisma.js"; // Load an imported value or module
import type { CreateServiceInput, ServiceQuery, UpdateServiceInput } from "../../types/service.types.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
// Blank line
export async function createService(data: CreateServiceInput) { // Make this value available to other files
  return prisma.service.create({ // Send this value back from the function
    data: { // Continue the simple backend code
      name: data.name, // Continue the simple backend code
      category: data.category, // Continue the simple backend code
      ...(data.description !== undefined && { description: data.description }), // Continue the simple backend code
      price: data.price, // Continue the simple backend code
      duration: data.duration, // Continue the simple backend code
      ...(data.image !== undefined && { image: data.image }), // Continue the simple backend code
      ...(data.isActive !== undefined && { isActive: data.isActive }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function getAllServices(query: ServiceQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const where = { // Store a value in a local variable
    ...(query.search && { // Continue the simple backend code
      name: { contains: query.search, mode: "insensitive" as const }, // Continue the simple backend code
    }), // Continue the simple backend code
    ...(query.isActive !== undefined && { isActive: query.isActive === "true" }), // Continue the simple backend code
  }; // Continue the simple backend code
  const [services, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.service.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { createdAt: "desc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.service.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
// Blank line
  return { // Send this value back from the function
    services, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getServiceById(id: number) { // Make this value available to other files
  return prisma.service.findUnique({ where: { id } }); // Send this value back from the function
} // End a code block
// Blank line
export async function updateService(id: number, data: UpdateServiceInput) { // Make this value available to other files
  return prisma.service.update({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    data: { // Continue the simple backend code
      ...(data.name !== undefined && { name: data.name }), // Continue the simple backend code
      ...(data.category !== undefined && { category: data.category }), // Continue the simple backend code
      ...(data.description !== undefined && { description: data.description }), // Continue the simple backend code
      ...(data.price !== undefined && { price: data.price }), // Continue the simple backend code
      ...(data.duration !== undefined && { duration: data.duration }), // Continue the simple backend code
      ...(data.image !== undefined && { image: data.image }), // Continue the simple backend code
      ...(data.isActive !== undefined && { isActive: data.isActive }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function deleteService(id: number) { // Make this value available to other files
  return prisma.service.delete({ where: { id } }); // Send this value back from the function
} // End a code block

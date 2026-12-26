import prisma from "../../config/prisma.js"; // Load an imported value or module
import type { BrandQuery, CreateBrandInput, UpdateBrandInput } from "../../types/brand.types.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
// Blank line
export async function createBrand(data: CreateBrandInput) { // Make this value available to other files
  return prisma.brand.create({ // Send this value back from the function
    data: { // Continue the simple backend code
      name: data.name, // Continue the simple backend code
      ...(data.image !== undefined && { image: data.image }), // Continue the simple backend code
      ...(data.isActive !== undefined && { isActive: data.isActive }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function getAllBrands(query: BrandQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const where = { // Store a value in a local variable
    ...(query.search && { // Continue the simple backend code
      name: { contains: query.search, mode: "insensitive" as const }, // Continue the simple backend code
    }), // Continue the simple backend code
    ...(query.isActive !== undefined && { isActive: query.isActive === "true" }), // Continue the simple backend code
  }; // Continue the simple backend code
// Blank line
  const [brands, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.brand.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { createdAt: "desc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.brand.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
// Blank line
  return { // Send this value back from the function
    brands, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getBrandById(id: number) { // Make this value available to other files
  return prisma.brand.findUnique({ where: { id } }); // Send this value back from the function
} // End a code block
// Blank line
export async function updateBrand(id: number, data: UpdateBrandInput) { // Make this value available to other files
  return prisma.brand.update({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    data: { // Continue the simple backend code
      ...(data.name !== undefined && { name: data.name }), // Continue the simple backend code
      ...(data.image !== undefined && { image: data.image }), // Continue the simple backend code
      ...(data.isActive !== undefined && { isActive: data.isActive }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
export async function deleteBrand(id: number) { // Make this value available to other files
  return prisma.brand.delete({ where: { id } }); // Send this value back from the function
} // End a code block

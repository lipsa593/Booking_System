import prisma from "../../config/prisma.js";
import type { BrandQuery, CreateBrandInput, UpdateBrandInput } from "../../types/brand.types.js";
import { parsePagination } from "../../utils/request.js";

export async function createBrand(data: CreateBrandInput) {
  return prisma.brand.create({
    data: {
      name: data.name,
      ...(data.image !== undefined && { image: data.image }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });
}

export async function getAllBrands(query: BrandQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const where = {
    ...(query.search && {
      name: { contains: query.search, mode: "insensitive" as const },
    }),
    ...(query.isActive !== undefined && { isActive: query.isActive === "true" }),
  };

  const [brands, total] = await prisma.$transaction([
    prisma.brand.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.brand.count({ where }),
  ]);

  return {
    brands,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getBrandById(id: number) {
  return prisma.brand.findUnique({ where: { id } });
}

export async function updateBrand(id: number, data: UpdateBrandInput) {
  return prisma.brand.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.image !== undefined && { image: data.image }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });
}

export async function deleteBrand(id: number) {
  return prisma.brand.delete({ where: { id } });
}

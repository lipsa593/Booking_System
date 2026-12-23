import prisma from "../../config/prisma.js";
import type { CreateServiceInput, ServiceQuery, UpdateServiceInput } from "../../types/service.types.js";
import { parsePagination } from "../../utils/request.js";

export async function createService(data: CreateServiceInput) {
  return prisma.service.create({
    data: {
      name: data.name,
      ...(data.description !== undefined && { description: data.description }),
      price: data.price,
      duration: data.duration,
      ...(data.image !== undefined && { image: data.image }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });
}

export async function getAllServices(query: ServiceQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const where = {
    ...(query.search && {
      name: { contains: query.search, mode: "insensitive" as const },
    }),
    ...(query.isActive !== undefined && { isActive: query.isActive === "true" }),
  };
  const [services, total] = await prisma.$transaction([
    prisma.service.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.service.count({ where }),
  ]);

  return {
    services,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getServiceById(id: number) {
  return prisma.service.findUnique({ where: { id } });
}

export async function updateService(id: number, data: UpdateServiceInput) {
  return prisma.service.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.duration !== undefined && { duration: data.duration }),
      ...(data.image !== undefined && { image: data.image }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });
}

export async function deleteService(id: number) {
  return prisma.service.delete({ where: { id } });
}
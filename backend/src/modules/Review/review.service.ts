import prisma from "../../config/prisma.js";
import { AppError } from "../../errors/AppError.js";
import type { CreateReviewInput, ReviewQuery, UpdateReviewInput } from "../../types/review.types.js";
import { parsePagination } from "../../utils/request.js";

const reviewIncludes = {
  user: { select: { id: true, name: true } },
  booking: {
    select: {
      id: true,
      service: { select: { id: true, name: true } },
      team: { select: { id: true, name: true } },
    },
  },
};

async function validateReview(data: CreateReviewInput) {
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
    throw new AppError(400, "rating must be a whole number from 1 to 5");
  }
  const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } });
  if (!booking || booking.userId !== data.userId) {
    throw new AppError(400, "The booking does not belong to this user");
  }
  if (booking.status !== "COMPLETED") {
    throw new AppError(400, "Only completed bookings can be reviewed");
  }
}

export async function createReview(data: CreateReviewInput) {
  await validateReview(data);
  return prisma.review.create({ data, include: reviewIncludes });
}

export async function getAllReviews(query: ReviewQuery) {
  const { page, limit } = parsePagination(query.page, query.limit);
  const rating = query.rating === undefined ? undefined : Number(query.rating);
  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new AppError(400, "rating must be a whole number from 1 to 5");
  }
  const where = {
    ...(query.userId && { userId: Number(query.userId) }),
    ...(query.bookingId && { bookingId: Number(query.bookingId) }),
    ...(rating !== undefined && { rating }),
  };
  const [reviews, total] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      include: reviewIncludes,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.count({ where }),
  ]);
  return {
    reviews,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getReviewById(id: number) {
  return prisma.review.findUnique({ where: { id }, include: reviewIncludes });
}

export async function updateReview(id: number, data: UpdateReviewInput) {
  const current = await prisma.review.findUnique({ where: { id } });
  if (!current) throw new AppError(404, "Review not found");
  const nextData = {
    userId: data.userId ?? current.userId,
    bookingId: data.bookingId ?? current.bookingId,
    rating: data.rating ?? current.rating,
    comment: data.comment === undefined ? current.comment : data.comment,
  };
  await validateReview(nextData);
  return prisma.review.update({ where: { id }, data: nextData, include: reviewIncludes });
}

export async function deleteReview(id: number) {
  return prisma.review.delete({ where: { id } });
}

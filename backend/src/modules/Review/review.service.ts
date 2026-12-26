import prisma from "../../config/prisma.js"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { CreateReviewInput, ReviewQuery, UpdateReviewInput } from "../../types/review.types.js"; // Load an imported value or module
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
// Blank line
const reviewIncludes = { // Store a value in a local variable
  user: { select: { id: true, name: true } }, // Continue the simple backend code
  booking: { // Continue the simple backend code
    select: { // Continue the simple backend code
      id: true, // Continue the simple backend code
      service: { select: { id: true, name: true } }, // Continue the simple backend code
      team: { select: { id: true, name: true } }, // Continue the simple backend code
    }, // Continue the simple backend code
  }, // Continue the simple backend code
}; // Continue the simple backend code
// Blank line
async function validateReview(data: CreateReviewInput) { // Define a reusable function
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) { // Run this code only when the condition is true
    throw new AppError(400, "rating must be a whole number from 1 to 5"); // Stop and report an error
  } // End a code block
  const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } }); // Store a value in a local variable
  if (!booking || booking.userId !== data.userId) { // Run this code only when the condition is true
    throw new AppError(400, "The booking does not belong to this user"); // Stop and report an error
  } // End a code block
  if (booking.status !== "COMPLETED") { // Run this code only when the condition is true
    throw new AppError(400, "Only completed bookings can be reviewed"); // Stop and report an error
  } // End a code block
} // End a code block
// Blank line
export async function createReview(data: CreateReviewInput) { // Make this value available to other files
  await validateReview(data); // Wait for this asynchronous operation
  return prisma.review.create({ data, include: reviewIncludes }); // Send this value back from the function
} // End a code block
// Blank line
export async function getAllReviews(query: ReviewQuery) { // Make this value available to other files
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
  const rating = query.rating === undefined ? undefined : Number(query.rating); // Store a value in a local variable
  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) { // Run this code only when the condition is true
    throw new AppError(400, "rating must be a whole number from 1 to 5"); // Stop and report an error
  } // End a code block
  const where = { // Store a value in a local variable
    ...(query.userId && { userId: Number(query.userId) }), // Continue the simple backend code
    ...(query.bookingId && { bookingId: Number(query.bookingId) }), // Continue the simple backend code
    ...(rating !== undefined && { rating }), // Continue the simple backend code
  }; // Continue the simple backend code
  const [reviews, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.review.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      include: reviewIncludes, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { createdAt: "desc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.review.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
  return { // Send this value back from the function
    reviews, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function getReviewById(id: number) { // Make this value available to other files
  return prisma.review.findUnique({ where: { id }, include: reviewIncludes }); // Send this value back from the function
} // End a code block
// Blank line
export async function updateReview(id: number, data: UpdateReviewInput) { // Make this value available to other files
  const current = await prisma.review.findUnique({ where: { id } }); // Store a value in a local variable
  if (!current) throw new AppError(404, "Review not found"); // Run this code only when the condition is true
  const nextData = { // Store a value in a local variable
    userId: data.userId ?? current.userId, // Continue the simple backend code
    bookingId: data.bookingId ?? current.bookingId, // Continue the simple backend code
    rating: data.rating ?? current.rating, // Continue the simple backend code
    comment: data.comment === undefined ? current.comment : data.comment, // Continue the simple backend code
  }; // Continue the simple backend code
  await validateReview(nextData); // Wait for this asynchronous operation
  return prisma.review.update({ where: { id }, data: nextData, include: reviewIncludes }); // Send this value back from the function
} // End a code block
// Blank line
export async function deleteReview(id: number) { // Make this value available to other files
  return prisma.review.delete({ where: { id } }); // Send this value back from the function
} // End a code block

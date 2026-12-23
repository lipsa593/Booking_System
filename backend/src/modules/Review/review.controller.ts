import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { CreateReviewInput, ReviewQuery, UpdateReviewInput } from "../../types/review.types.js";
import { parseId, parseOptionalText, requirePositiveNumber } from "../../utils/request.js";
import { createReview, deleteReview, getAllReviews, getReviewById, updateReview } from "./review.service.js";

function getReviewData(body: CreateReviewInput | UpdateReviewInput, required: boolean): UpdateReviewInput {
  const data: UpdateReviewInput = {};
  if (body.userId !== undefined || required) data.userId = requirePositiveNumber(body.userId, "userId");
  if (body.bookingId !== undefined || required) data.bookingId = requirePositiveNumber(body.bookingId, "bookingId");
  if (body.rating !== undefined || required) {
    const rating = requirePositiveNumber(body.rating, "rating");
    if (!Number.isInteger(rating) || rating > 5) throw new AppError(400, "rating must be a whole number from 1 to 5");
    data.rating = rating;
  }
  if (body.comment !== undefined) data.comment = parseOptionalText(body.comment, "comment");
  return data;
}

function getReviewQuery(request: Request): ReviewQuery {
  const { page, limit, userId, bookingId, rating } = request.query;
  return {
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof userId === "string" && { userId }),
    ...(typeof bookingId === "string" && { bookingId }),
    ...(typeof rating === "string" && { rating }),
  };
}

export async function createReviewHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getReviewData((request.body ?? {}) as CreateReviewInput, true) as CreateReviewInput;
    response.status(201).json(await createReview(data));
  } catch (error) {
    next(error);
  }
}

export async function listReviews(request: Request, response: Response, next: NextFunction) {
  try {
    const query = getReviewQuery(request);
    if (query.userId !== undefined) parseId(query.userId);
    if (query.bookingId !== undefined) parseId(query.bookingId);
    response.status(200).json(await getAllReviews(query));
  } catch (error) {
    next(error);
  }
}

export async function getReview(request: Request, response: Response, next: NextFunction) {
  try {
    const review = await getReviewById(parseId(request.params.id));
    if (!review) {
      response.status(404).json({ success: false, message: "Review not found" });
      return;
    }
    response.status(200).json(review);
  } catch (error) {
    next(error);
  }
}

export async function updateReviewHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getReviewData((request.body ?? {}) as UpdateReviewInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    response.status(200).json(await updateReview(parseId(request.params.id), data));
  } catch (error) {
    next(error);
  }
}

export async function deleteReviewHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteReview(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}

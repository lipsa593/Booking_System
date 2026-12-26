import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { CreateReviewInput, ReviewQuery, UpdateReviewInput } from "../../types/review.types.js"; // Load an imported value or module
import { parseId, parseOptionalText, requirePositiveNumber } from "../../utils/request.js"; // Load an imported value or module
import { createReview, deleteReview, getAllReviews, getReviewById, updateReview } from "./review.service.js"; // Load an imported value or module
// Blank line
function getReviewData(body: CreateReviewInput | UpdateReviewInput, required: boolean): UpdateReviewInput { // Define a reusable function
  const data: UpdateReviewInput = {}; // Store a value in a local variable
  if (body.userId !== undefined || required) data.userId = requirePositiveNumber(body.userId, "userId"); // Run this code only when the condition is true
  if (body.bookingId !== undefined || required) data.bookingId = requirePositiveNumber(body.bookingId, "bookingId"); // Run this code only when the condition is true
  if (body.rating !== undefined || required) { // Run this code only when the condition is true
    const rating = requirePositiveNumber(body.rating, "rating"); // Store a value in a local variable
    if (!Number.isInteger(rating) || rating > 5) throw new AppError(400, "rating must be a whole number from 1 to 5"); // Run this code only when the condition is true
    data.rating = rating; // Continue the simple backend code
  } // End a code block
  if (body.comment !== undefined) data.comment = parseOptionalText(body.comment, "comment"); // Run this code only when the condition is true
  return data; // Send this value back from the function
} // End a code block
// Blank line
function getReviewQuery(request: Request): ReviewQuery { // Define a reusable function
  const { page, limit, userId, bookingId, rating } = request.query; // Store a value in a local variable
  return { // Send this value back from the function
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof userId === "string" && { userId }), // Continue the simple backend code
    ...(typeof bookingId === "string" && { bookingId }), // Continue the simple backend code
    ...(typeof rating === "string" && { rating }), // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function createReviewHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getReviewData((request.body ?? {}) as CreateReviewInput, true) as CreateReviewInput; // Store a value in a local variable
    response.status(201).json(await createReview(data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listReviews(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const query = getReviewQuery(request); // Store a value in a local variable
    if (query.userId !== undefined) parseId(query.userId); // Run this code only when the condition is true
    if (query.bookingId !== undefined) parseId(query.bookingId); // Run this code only when the condition is true
    response.status(200).json(await getAllReviews(query)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getReview(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const review = await getReviewById(parseId(request.params.id)); // Store a value in a local variable
    if (!review) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Review not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(review); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateReviewHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getReviewData((request.body ?? {}) as UpdateReviewInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    response.status(200).json(await updateReview(parseId(request.params.id), data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteReviewHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteReview(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block

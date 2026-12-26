import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { createReviewSchema, idParamsSchema, reviewQuerySchema, updateReviewSchema } from "../../validation/schemas.js";
import { createReviewHandler, deleteReviewHandler, getReview, listReviews, updateReviewHandler } from "./review.controller.js";

const router = Router();

router.route("/").get(validate(reviewQuerySchema, "query"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), listReviews).post(validate(createReviewSchema, "body"), authorize("ADMIN", "CUSTOMER"), createReviewHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), getReview).put(validate(idParamsSchema, "params"), validate(updateReviewSchema, "body"), authorize("ADMIN", "CUSTOMER"), updateReviewHandler).patch(validate(idParamsSchema, "params"), validate(updateReviewSchema, "body"), authorize("ADMIN", "CUSTOMER"), updateReviewHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteReviewHandler);

export default router;

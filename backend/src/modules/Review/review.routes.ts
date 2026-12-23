import { Router } from "express";
import {
  createReviewHandler,
  deleteReviewHandler,
  getReview,
  listReviews,
  updateReviewHandler,
} from "./review.controller.js";

const router = Router();

router.route("/").get(listReviews).post(createReviewHandler);
router.route("/:id").get(getReview).put(updateReviewHandler).patch(updateReviewHandler).delete(deleteReviewHandler);

export default router;

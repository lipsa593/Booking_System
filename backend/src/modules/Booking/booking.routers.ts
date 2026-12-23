import { Router } from "express";
import {
  createBookingHandler,
  deleteBookingHandler,
  getBooking,
  listBookings,
  updateBookingHandler,
} from "./booking.controller.js";

const router = Router();

router.route("/").get(listBookings).post(createBookingHandler);
router
  .route("/:id")
  .get(getBooking)
  .put(updateBookingHandler)
  .patch(updateBookingHandler)
  .delete(deleteBookingHandler);

export default router;
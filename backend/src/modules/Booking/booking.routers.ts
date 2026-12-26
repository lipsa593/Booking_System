import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { bookingQuerySchema, createBookingSchema, idParamsSchema, updateBookingSchema } from "../../validation/schemas.js";
import { createBookingHandler, deleteBookingHandler, getBooking, listBookings, updateBookingHandler } from "./booking.controller.js";

const router = Router();

router.route("/").get(validate(bookingQuerySchema, "query"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), listBookings).post(validate(createBookingSchema, "body"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), createBookingHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), getBooking).put(validate(idParamsSchema, "params"), validate(updateBookingSchema, "body"), authorize("ADMIN", "THERAPIST"), updateBookingHandler).patch(validate(idParamsSchema, "params"), validate(updateBookingSchema, "body"), authorize("ADMIN", "THERAPIST"), updateBookingHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteBookingHandler);

export default router;

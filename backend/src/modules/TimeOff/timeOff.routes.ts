import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { createTimeOffSchema, idParamsSchema, timeOffQuerySchema, updateTimeOffSchema } from "../../validation/schemas.js";
import { createTimeOffHandler, deleteTimeOffHandler, getTimeOff, listTimeOff, updateTimeOffHandler } from "./timeOff.controller.js";

const router = Router();

router.route("/").get(validate(timeOffQuerySchema, "query"), authorize("ADMIN", "THERAPIST"), listTimeOff).post(validate(createTimeOffSchema, "body"), authorize("ADMIN", "THERAPIST"), createTimeOffHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST"), getTimeOff).put(validate(idParamsSchema, "params"), validate(updateTimeOffSchema, "body"), authorize("ADMIN", "THERAPIST"), updateTimeOffHandler).patch(validate(idParamsSchema, "params"), validate(updateTimeOffSchema, "body"), authorize("ADMIN", "THERAPIST"), updateTimeOffHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST"), deleteTimeOffHandler);

export default router;

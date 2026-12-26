import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { createWorkingScheduleSchema, idParamsSchema, updateWorkingScheduleSchema, workingScheduleQuerySchema } from "../../validation/schemas.js";
import { createWorkingScheduleHandler, deleteWorkingScheduleHandler, getWorkingSchedule, listWorkingSchedules, updateWorkingScheduleHandler } from "./workingSchedule.controller.js";

const router = Router();

router.route("/").get(validate(workingScheduleQuerySchema, "query"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), listWorkingSchedules).post(validate(createWorkingScheduleSchema, "body"), authorize("ADMIN"), createWorkingScheduleHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), getWorkingSchedule).put(validate(idParamsSchema, "params"), validate(updateWorkingScheduleSchema, "body"), authorize("ADMIN"), updateWorkingScheduleHandler).patch(validate(idParamsSchema, "params"), validate(updateWorkingScheduleSchema, "body"), authorize("ADMIN"), updateWorkingScheduleHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteWorkingScheduleHandler);

export default router;

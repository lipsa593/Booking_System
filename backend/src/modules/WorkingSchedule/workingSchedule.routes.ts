import { Router } from "express";
import {
  createWorkingScheduleHandler,
  deleteWorkingScheduleHandler,
  getWorkingSchedule,
  listWorkingSchedules,
  updateWorkingScheduleHandler,
} from "./workingSchedule.controller.js";

const router = Router();

router.route("/").get(listWorkingSchedules).post(createWorkingScheduleHandler);
router.route("/:id").get(getWorkingSchedule).put(updateWorkingScheduleHandler).patch(updateWorkingScheduleHandler).delete(deleteWorkingScheduleHandler);

export default router;

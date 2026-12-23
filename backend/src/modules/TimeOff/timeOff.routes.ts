import { Router } from "express";
import {
  createTimeOffHandler,
  deleteTimeOffHandler,
  getTimeOff,
  listTimeOff,
  updateTimeOffHandler,
} from "./timeOff.controller.js";

const router = Router();

router.route("/").get(listTimeOff).post(createTimeOffHandler);
router.route("/:id").get(getTimeOff).put(updateTimeOffHandler).patch(updateTimeOffHandler).delete(deleteTimeOffHandler);

export default router;

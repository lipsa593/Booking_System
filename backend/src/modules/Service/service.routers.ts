import { Router } from "express";
import {
  createServiceHandler,
  deleteServiceHandler,
  getService,
  listServices,
  updateServiceHandler,
} from "./service.controller.js";

const router = Router();

router.route("/").get(listServices).post(createServiceHandler);
router
  .route("/:id")
  .get(getService)
  .put(updateServiceHandler)
  .patch(updateServiceHandler)
  .delete(deleteServiceHandler);

export default router;
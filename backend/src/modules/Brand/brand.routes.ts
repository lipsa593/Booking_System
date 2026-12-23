import { Router } from "express";
import {
  createBrandHandler,
  deleteBrandHandler,
  getBrand,
  listBrands,
  updateBrandHandler,
} from "./brand.controller.js";

const router = Router();

router.route("/").get(listBrands).post(createBrandHandler);
router
  .route("/:id")
  .get(getBrand)
  .put(updateBrandHandler)
  .patch(updateBrandHandler)
  .delete(deleteBrandHandler);

export default router;
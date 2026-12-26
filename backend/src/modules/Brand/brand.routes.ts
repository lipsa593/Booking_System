import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { brandQuerySchema, createBrandSchema, idParamsSchema, updateBrandSchema } from "../../validation/schemas.js";
import { createBrandHandler, deleteBrandHandler, getBrand, listBrands, updateBrandHandler } from "./brand.controller.js";

const router = Router();

router.route("/").get(validate(brandQuerySchema, "query"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), listBrands).post(validate(createBrandSchema, "body"), authorize("ADMIN"), createBrandHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), getBrand).put(validate(idParamsSchema, "params"), validate(updateBrandSchema, "body"), authorize("ADMIN"), updateBrandHandler).patch(validate(idParamsSchema, "params"), validate(updateBrandSchema, "body"), authorize("ADMIN"), updateBrandHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteBrandHandler);

export default router;

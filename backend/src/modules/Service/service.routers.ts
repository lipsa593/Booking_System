import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { createServiceSchema, idParamsSchema, serviceQuerySchema, updateServiceSchema } from "../../validation/schemas.js";
import { createServiceHandler, deleteServiceHandler, getService, listServices, updateServiceHandler } from "./service.controller.js";

const router = Router();

router.route("/").get(validate(serviceQuerySchema, "query"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), listServices).post(validate(createServiceSchema, "body"), authorize("ADMIN"), createServiceHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), getService).put(validate(idParamsSchema, "params"), validate(updateServiceSchema, "body"), authorize("ADMIN"), updateServiceHandler).patch(validate(idParamsSchema, "params"), validate(updateServiceSchema, "body"), authorize("ADMIN"), updateServiceHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteServiceHandler);

export default router;

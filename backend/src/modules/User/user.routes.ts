import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { createUserSchema, idParamsSchema, updateUserSchema, userQuerySchema } from "../../validation/schemas.js";
import { createUserHandler, deleteUserHandler, getUser, listUsers, updateUserHandler } from "./user.controller.js";

const router = Router();

router.route("/").get(validate(userQuerySchema, "query"), authorize("ADMIN"), listUsers).post(validate(createUserSchema, "body"), authorize("ADMIN"), createUserHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN"), getUser).put(validate(idParamsSchema, "params"), validate(updateUserSchema, "body"), authorize("ADMIN"), updateUserHandler).patch(validate(idParamsSchema, "params"), validate(updateUserSchema, "body"), authorize("ADMIN"), updateUserHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteUserHandler);

export default router;

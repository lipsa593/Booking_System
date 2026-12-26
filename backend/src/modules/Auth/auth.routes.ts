// This file defines the public login route.
import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { createStaffSchema, loginSchema, roleLoginSchema, signupSchema } from "../../validation/schemas.js";
import { createStaffHandler, loginHandler, roleLoginHandler, signupHandler } from "./auth.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/login", validate(loginSchema, "body"), loginHandler);
router.post("/login/:role", validate(roleLoginSchema.omit({ role: true }), "body"), roleLoginHandler);
router.post("/signup", validate(signupSchema, "body"), signupHandler);
router.post("/staff", authenticate, authorize("ADMIN"), validate(createStaffSchema, "body"), createStaffHandler);

export default router;

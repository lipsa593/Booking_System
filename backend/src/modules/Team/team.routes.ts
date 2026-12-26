import { Router } from "express";
import { validate } from "../../middleware/validation.middleware.js";
import { authorize } from "../../middleware/auth.middleware.js";
import { createTeamSchema, idParamsSchema, teamQuerySchema, updateTeamSchema } from "../../validation/schemas.js";
import { createTeamMemberHandler, deleteTeamMemberHandler, getTeamMember, listTeamMembers, updateTeamMemberHandler } from "./team.controller.js";

const router = Router();

router.route("/").get(validate(teamQuerySchema, "query"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), listTeamMembers).post(validate(createTeamSchema, "body"), authorize("ADMIN"), createTeamMemberHandler);
router.route("/:id").get(validate(idParamsSchema, "params"), authorize("ADMIN", "THERAPIST", "CUSTOMER"), getTeamMember).put(validate(idParamsSchema, "params"), validate(updateTeamSchema, "body"), authorize("ADMIN", "THERAPIST"), updateTeamMemberHandler).patch(validate(idParamsSchema, "params"), validate(updateTeamSchema, "body"), authorize("ADMIN", "THERAPIST"), updateTeamMemberHandler).delete(validate(idParamsSchema, "params"), authorize("ADMIN"), deleteTeamMemberHandler);

export default router;

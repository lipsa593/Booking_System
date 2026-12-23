import { Router } from "express";
import {
  createTeamMemberHandler,
  deleteTeamMemberHandler,
  getTeamMember,
  listTeamMembers,
  updateTeamMemberHandler,
} from "./team.controller.js";

const router = Router();

router.route("/").get(listTeamMembers).post(createTeamMemberHandler);
router.route("/:id").get(getTeamMember).put(updateTeamMemberHandler).patch(updateTeamMemberHandler).delete(deleteTeamMemberHandler);

export default router;
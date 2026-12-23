import { Router } from "express";
import {
  createUserHandler,
  deleteUserHandler,
  getUser,
  listUsers,
  updateUserHandler,
} from "./user.controller.js";

const router = Router();

router.route("/").get(listUsers).post(createUserHandler);
router.route("/:id").get(getUser).put(updateUserHandler).patch(updateUserHandler).delete(deleteUserHandler);

export default router;
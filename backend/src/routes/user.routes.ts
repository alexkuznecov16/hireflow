
import { Router } from "express";

import {
  getCurrentUser,
  updateCurrentUser,
  deleteCurrentUser
} from "../controllers/user.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/me", getCurrentUser);
router.patch("/me", updateCurrentUser);
router.delete("/me", deleteCurrentUser);

export default router;

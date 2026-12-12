
import { Router } from "express";
import {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
} from "../controllers/application.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.post("/", createApplication);
router.get("/", getApplications);
router.get("/:id", getApplicationById);
router.patch("/:id", updateApplication);
router.delete("/:id", deleteApplication);

export default router;

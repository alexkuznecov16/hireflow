
import { Router } from "express";

import {
  createInterview,
  getApplicationInterviews,
  getAllInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from "../controllers/interview.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

// Interviews connected to applications
router.post(
  "/applications/:applicationId/interviews",
  createInterview
);

router.get(
  "/applications/:applicationId/interviews",
  getApplicationInterviews
);

// All interviews
router.get("/interviews", getAllInterviews);

// Single interview
router.get("/interviews/:id", getInterviewById);

// Update interview
router.patch("/interviews/:id", updateInterview);

// Delete interview
router.delete("/interviews/:id", deleteInterview);

export default router;

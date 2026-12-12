
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const interviewSchema = z.object({
  scheduledAt: z.string().datetime(),
  interviewType: z
    .enum(["TECHNICAL", "HR", "BEHAVIORAL", "FINAL", "OTHER"])
    .optional(),
  meetingUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().max(5000).optional(),
});

const updateInterviewSchema = interviewSchema.partial();

export async function createInterview(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const applicationId = getParam(req.params.applicationId);

    if (!applicationId) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const parsed = interviewSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview data.",
        errors: parsed.error.flatten(),
      });
    }

    const application = await prisma.jobApplication.findFirst({
      where: {
        id: applicationId,
        userId,
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const interview = await prisma.interview.create({
      data: {
        ...parsed.data,
        scheduledAt: new Date(parsed.data.scheduledAt),
        meetingUrl: parsed.data.meetingUrl || null,
        applicationId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Interview created successfully.",
      interview,
    });
  } catch (error) {
    console.error("CREATE INTERVIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create interview.",
    });
  }
}

export async function getApplicationInterviews(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = req.userId;
    const applicationId = getParam(req.params.applicationId);

    if (!applicationId) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const application = await prisma.jobApplication.findFirst({
      where: { id: applicationId, userId },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const interviews = await prisma.interview.findMany({
      where: { applicationId },
      orderBy: { scheduledAt: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("GET APPLICATION INTERVIEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews.",
    });
  }
}

export async function getAllInterviews(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const interviews = await prisma.interview.findMany({
      where: {
        application: { userId },
      },
      include: {
        application: {
          select: {
            id: true,
            company: true,
            position: true,
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("GET ALL INTERVIEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews.",
    });
  }
}

export async function getInterviewById(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const id = getParam(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Interview ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const interview = await prisma.interview.findFirst({
      where: {
        id,
        application: { userId },
      },
      include: {
        application: {
          select: {
            id: true,
            company: true,
            position: true,
          },
        },
      },
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("GET INTERVIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview.",
    });
  }
}

export async function updateInterview(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const id = getParam(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Interview ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const parsed = updateInterviewSchema.safeParse(req.body);

    if (!parsed.success || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview data.",
        errors: parsed.success ? undefined : parsed.error.flatten(),
      });
    }

    const existing = await prisma.interview.findFirst({
      where: {
        id,
        application: { userId },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    const data = parsed.data;

    const interview = await prisma.interview.update({
      where: { id },
      data: {
        ...data,
        ...(data.scheduledAt
          ? { scheduledAt: new Date(data.scheduledAt) }
          : {}),
        ...(data.meetingUrl !== undefined
          ? { meetingUrl: data.meetingUrl || null }
          : {}),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Interview updated successfully.",
      interview,
    });
  } catch (error) {
    console.error("UPDATE INTERVIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update interview.",
    });
  }
}

export async function deleteInterview(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const id = getParam(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Interview ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const existing = await prisma.interview.findFirst({
      where: {
        id,
        application: { userId },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    await prisma.interview.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Interview deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE INTERVIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete interview.",
    });
  }
}

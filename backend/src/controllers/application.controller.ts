
import type { Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const applicationFields = z.object({
  company: z.string().trim().min(1).max(100),
  position: z.string().trim().min(1).max(100),
  location: z.string().trim().max(100).optional(),
  jobUrl: z.string().trim().url().optional().or(z.literal("")),
  description: z.string().max(10000).optional(),
  notes: z.string().max(5000).optional(),
  salaryMin: z.number().nonnegative().optional(),
  salaryMax: z.number().nonnegative().optional(),
  salaryCurrency: z.string().length(3).default("EUR"),
  employmentType: z.enum([
    "FULL_TIME",
    "PART_TIME",
    "CONTRACT",
    "INTERNSHIP",
    "FREELANCE",
  ]).optional(),
  status: z.enum([
    "SAVED",
    "APPLIED",
    "INTERVIEW",
    "OFFER",
    "REJECTED",
  ]).optional(),
});

const applicationSchema = applicationFields.refine(
  (data) =>
    data.salaryMin === undefined ||
    data.salaryMax === undefined ||
    data.salaryMin <= data.salaryMax,
  {
    message: "Minimum salary cannot exceed maximum salary.",
    path: ["salaryMax"],
  }
);

// CREATE APPLICATION
export async function createApplication(
  req: AuthRequest,
  res: Response
) {
  try {
    const result = applicationFields.partial().safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { company, position, salaryMin, salaryMax, ...optionalFields } =
      result.data;

    if (!company || !position) {
      return res.status(400).json({
        success: false,
        message: "Company and position are required.",
      });
    }

    if (
      salaryMin !== undefined &&
      salaryMax !== undefined &&
      salaryMin > salaryMax
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary.",
      });
    }

    const application = await prisma.jobApplication.create({
      data: {
        company,
        position,
        ...optionalFields,
        salaryMin,
        salaryMax,
        userId: req.userId!,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully.",
      application,
    });
  } catch (error) {
    console.error("CREATE APPLICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not create application.",
    });
  }
}

// GET ALL APPLICATIONS
export async function getApplications(
  req: AuthRequest,
  res: Response
) {
  try {
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const allowedStatuses = [
      "SAVED",
      "APPLIED",
      "INTERVIEW",
      "OFFER",
      "REJECTED",
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const applications = await prisma.jobApplication.findMany({
      where: {
        userId: req.userId!,
        ...(status ? { status: status as never } : {}),
        ...(search
          ? {
              OR: [
                {
                  company: {
                    contains: search,
                  },
                },
                {
                  position: {
                    contains: search,
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("GET APPLICATIONS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve applications.",
    });
  }
}

// GET SINGLE APPLICATION
export async function getApplicationById(
  req: AuthRequest,
  res: Response
) {
  
  try {
    const id = getParam(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    const application = await prisma.jobApplication.findFirst({
      where: {
        id,
        userId: req.userId!,
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("GET APPLICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve application.",
    });
  }
}

// UPDATE APPLICATION
export async function updateApplication(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = getParam(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    const result = applicationFields.partial().safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        errors: result.error.flatten().fieldErrors,
      });
    }

    if (Object.keys(result.data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    const existing = await prisma.jobApplication.findFirst({
      where: {
        id,
        userId: req.userId!,
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const salaryMin = result.data.salaryMin ?? existing.salaryMin;
    const salaryMax = result.data.salaryMax ?? existing.salaryMax;

    if (
      salaryMin !== null &&
      salaryMax !== null &&
      salaryMin !== undefined &&
      salaryMax !== undefined &&
      salaryMin > salaryMax
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary.",
      });
    }

    const application = await prisma.jobApplication.update({
      where: {
        id: existing.id,
      },
      data: result.data,
    });

    return res.json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    console.error("UPDATE APPLICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update application.",
    });
  }
}

// DELETE APPLICATION
export async function deleteApplication(
  req: AuthRequest,
  res: Response
) {
  try {
    const id = getParam(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Application ID is required.",
      });
    }

    const existing = await prisma.jobApplication.findFirst({
      where: {
        id,
        userId: req.userId!,
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    await prisma.jobApplication.delete({
      where: {
        id: existing.id,
      },
    });

    return res.json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE APPLICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete application.",
    });
  }
}

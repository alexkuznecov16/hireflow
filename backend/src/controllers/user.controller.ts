
import type { Response } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";

import type { AuthRequest } from "../middleware/auth.middleware.js";
import { prisma } from "../lib/prisma.js";

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(50).optional(),
    email: z.string().trim().email().max(255).optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.email !== undefined,
    {
      message: "At least one field must be provided.",
    }
  );

export async function getCurrentUser(
  req: AuthRequest,
  res: Response
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("GET CURRENT USER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve user.",
    });
  }
}

export async function updateCurrentUser(
  req: AuthRequest,
  res: Response
) {
  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: validation.error.issues[0]?.message ?? "Invalid input.",
    });
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.userId! },
      data: validation.data,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return res.json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "This email address is already in use.",
      });
    }

    console.error("UPDATE CURRENT USER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update profile.",
    });
  }
}

export async function deleteCurrentUser(
  req: AuthRequest,
  res: Response
) {
  const passwordSchema = z.object({
    password: z.string().min(1),
  });

  const validation = passwordSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Password is required.",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      validation.data.password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password.",
      });
    }

    await prisma.user.delete({
      where: { id: user.id },
    });

    return res.status(200).json({
      success: true,
      message: "Account deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE ACCOUNT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete account.",
    });
  }
}
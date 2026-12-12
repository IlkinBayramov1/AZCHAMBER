import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError } from "../../core/AppError.js";
import { asyncHandler } from "../../core/asyncHandler.js";
import { formLimiter } from "../../middlewares/rateLimit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { uploadFiles } from "../../middlewares/upload.middleware.js";

const router = Router();

const CATEGORY_MAP = {
  membership: "MEMBERSHIP",
  service: "SERVICE",
  contact: "CONTACT",
  "country-partner": "COUNTRY_PARTNER",
  general: "GENERAL",
};

const newsletterSchema = z.object({
  email: z.string().email(),
  interests: z.string().max(300).optional(),
});

router.post(
  "/submit",
  formLimiter,
  uploadFiles.array("files", 3),
  asyncHandler(async (req, res) => {
    let rawCategory = req.body?.category;
    let payload = req.body?.payload;

    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch {
        throw new AppError(400, "Invalid form payload.");
      }
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new AppError(400, "Form payload is required.");
    }

    const category = CATEGORY_MAP[String(rawCategory || "general").toLowerCase()] ?? "GENERAL";
    const filePaths = (req.files ?? []).map(f => f.filename);

    const record = await prisma.formSubmission.create({
      data: { category, payload, filePaths },
      select: { id: true, category: true, createdAt: true },
    });

    res.status(201).json({
      ok: true,
      id: record.id,
      message: "Your submission has been received. Our team will follow up shortly.",
    });
  })
);

router.post(
  "/newsletter",
  formLimiter,
  validate(newsletterSchema),
  asyncHandler(async (req, res) => {
    const { email, interests } = req.body;
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { interests },
      create: { email, interests },
    });

    res.status(201).json({
      ok: true,
      message: "Subscribed to AZ Chamber business updates.",
    });
  })
);

export default router;

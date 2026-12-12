import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError } from "../../core/AppError.js";
import { asyncHandler } from "../../core/asyncHandler.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();
router.use(requireAuth, requireRole("ADMIN", "COUNTRY_ADMIN"));

const submissionStatusSchema = z.object({
  status: z.enum(["NEW", "IN_REVIEW", "APPROVED", "REJECTED"]),
});

const companyVerifySchema = z.object({
  verified: z.boolean(),
  membershipTier: z.enum(["INDIVIDUAL", "SME", "CORPORATE", "INTERNATIONAL", "INSTITUTIONAL"]).optional(),
});

const eventSchema = z.object({
  title: z.string().min(2).max(200),
  category: z.string().min(2).max(80),
  summary: z.string().min(5).max(1000),
  location: z.string().max(160).optional(),
  eventDate: z.string().optional(),
});

router.get(
  "/overview",
  asyncHandler(async (_req, res) => {
    const [submissions, newSubmissions, companies, subscribers, events] = await Promise.all([
      prisma.formSubmission.count(),
      prisma.formSubmission.count({ where: { status: "NEW" } }),
      prisma.company.count(),
      prisma.newsletterSubscriber.count(),
      prisma.event.count(),
    ]);
    res.json({ ok: true, stats: { submissions, newSubmissions, companies, subscribers, events } });
  })
);

router.get(
  "/submissions",
  asyncHandler(async (_req, res) => {
    const submissions = await prisma.formSubmission.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    res.json({ ok: true, submissions });
  })
);

router.patch(
  "/submissions/:id",
  validate(submissionStatusSchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.formSubmission.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    });
    res.json({ ok: true, submission: updated });
  })
);

router.post(
  "/submissions/:id/provision",
  asyncHandler(async (req, res) => {
    const sub = await prisma.formSubmission.findUnique({ where: { id: req.params.id } });
    if (!sub) throw new AppError(404, "Submission not found.");

    const payload = typeof sub.payload === "object" && sub.payload ? sub.payload : {};
    const emailEntry = Object.entries(payload).find(([k]) => /email/i.test(k));
    const companyEntry = Object.entries(payload).find(([k]) => /company|organisation|name/i.test(k));

    const email = emailEntry ? String(emailEntry[1]).trim().toLowerCase() : "";
    const companyName = companyEntry ? String(companyEntry[1]).trim() : "Member Company";
    if (!email || !email.includes("@")) {
      throw new AppError(400, "Submission does not contain a valid email address.");
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, `A user account for ${email} already exists.`);
    }

    const tempPassword = `Azc!${crypto.randomBytes(4).toString("hex")}`;
    const passwordHash = await bcrypt.hash(tempPassword, 12);

    const [user, submission] = await prisma.$transaction([
      prisma.user.create({
        data: {
          email,
          passwordHash,
          role: "MEMBER",
          status: "ACTIVE",
          company: { create: { name: companyName || "Member Company", verified: true } },
        },
        select: { id: true, email: true, role: true },
      }),
      prisma.formSubmission.update({
        where: { id: sub.id },
        data: { status: "APPROVED" },
      }),
    ]);

    res.status(201).json({ ok: true, user, tempPassword, submission });
  })
);

router.get(
  "/submissions/files/:filename",
  asyncHandler(async (req, res) => {
    const safeName = path.basename(req.params.filename);
    const fullPath = path.resolve("uploads", safeName);
    if (!fs.existsSync(fullPath)) {
      throw new AppError(404, "File not found.");
    }
    res.download(fullPath, safeName);
  })
);

router.get(
  "/companies",
  asyncHandler(async (_req, res) => {
    const companies = await prisma.company.findMany({
      include: { user: { select: { email: true, status: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ ok: true, companies });
  })
);

router.patch(
  "/companies/:id",
  validate(companyVerifySchema),
  asyncHandler(async (req, res) => {
    const company = await prisma.company.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json({ ok: true, company });
  })
);

router.get(
  "/events",
  asyncHandler(async (_req, res) => {
    const events = await prisma.event.findMany({ orderBy: { createdAt: "desc" } });
    res.json({ ok: true, events });
  })
);

router.post(
  "/events",
  validate(eventSchema),
  asyncHandler(async (req, res) => {
    const { title, category, summary, location, eventDate } = req.body;
    const event = await prisma.event.create({
      data: {
        title,
        category,
        summary,
        location: location || null,
        eventDate: eventDate ? new Date(eventDate) : null,
      },
    });
    res.status(201).json({ ok: true, event });
  })
);

router.delete(
  "/events/:id",
  asyncHandler(async (req, res) => {
    await prisma.event.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  })
);

router.get(
  "/newsletter",
  asyncHandler(async (_req, res) => {
    const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
    res.json({ ok: true, subscribers });
  })
);

export default router;

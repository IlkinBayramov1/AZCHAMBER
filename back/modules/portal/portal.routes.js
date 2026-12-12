import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { asyncHandler } from "../../core/asyncHandler.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();
router.use(requireAuth, requireRole("MEMBER", "ADMIN", "COUNTRY_ADMIN"));

const companyUpdateSchema = z.object({
  name: z.string().min(2).max(160),
  sector: z.string().max(120).optional().nullable(),
  country: z.string().min(2).max(80).default("Azerbaijan"),
  website: z.string().max(255).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
});

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const company = await prisma.company.findUnique({ where: { userId: req.user.sub } });
    const upcomingEvents = await prisma.event.count({ where: { published: true } });
    const verifiedMembers = await prisma.company.count({ where: { verified: true } });
    res.json({ ok: true, company, stats: { upcomingEvents, verifiedMembers } });
  })
);

router.put(
  "/company",
  validate(companyUpdateSchema),
  asyncHandler(async (req, res) => {
    const company = await prisma.company.upsert({
      where: { userId: req.user.sub },
      update: req.body,
      create: { userId: req.user.sub, ...req.body },
    });
    res.json({ ok: true, company, message: "Company profile updated." });
  })
);

router.get(
  "/directory",
  asyncHandler(async (_req, res) => {
    const companies = await prisma.company.findMany({
      where: { verified: true },
      select: { id: true, name: true, sector: true, country: true, website: true, membershipTier: true },
      orderBy: { name: "asc" },
    });
    res.json({ ok: true, companies });
  })
);

export default router;

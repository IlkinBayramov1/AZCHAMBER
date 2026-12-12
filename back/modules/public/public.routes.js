import { Router } from "express";
import { prisma } from "../../config/db.js";
import { asyncHandler } from "../../core/asyncHandler.js";

const router = Router();

router.get(
  "/events",
  asyncHandler(async (_req, res) => {
    const events = await prisma.event.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ ok: true, events });
  })
);

export default router;

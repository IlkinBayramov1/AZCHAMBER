import { Router } from "express";
import { prisma } from "../config/db.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, status: "up", db: "connected" });
  } catch {
    res.status(503).json({ ok: false, status: "degraded", db: "disconnected" });
  }
});

export default router;

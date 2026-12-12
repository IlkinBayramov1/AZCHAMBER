import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError } from "../../core/AppError.js";
import { asyncHandler } from "../../core/asyncHandler.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authLimiter } from "../../middlewares/rateLimit.middleware.js";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  companyName: z.string().min(2).max(160).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(100),
});

function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
  res.cookie("azc_token", token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

async function authenticateUser(email, password, allowedRoles = null) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, "Invalid email or password.");
  }
  if (user.status !== "ACTIVE") {
    throw new AppError(403, "Account is not active.");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new AppError(403, "Access denied for this portal.");
  }
  return user;
}

router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { email, password, companyName } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AppError(409, "An account with this email already exists.");

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        ...(companyName ? { company: { create: { name: companyName } } } : {}),
      },
      select: { id: true, email: true, role: true },
    });

    setAuthCookie(res, user);
    res.status(201).json({ ok: true, user });
  })
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await authenticateUser(email, password);
    setAuthCookie(res, user);
    res.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
  })
);

router.post(
  "/admin/login",
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await authenticateUser(email, password, ["ADMIN", "COUNTRY_ADMIN"]);
    setAuthCookie(res, user);
    res.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
  })
);

router.post("/logout", (_req, res) => {
  res.clearCookie("azc_token");
  res.json({ ok: true });
});

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { id: true, email: true, role: true, status: true, company: true },
    });
    if (!user) throw new AppError(401, "Session user not found.");
    res.json({ ok: true, user });
  })
);

router.patch(
  "/password",
  requireAuth,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.sub } });
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new AppError(400, "Current password is incorrect.");
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ ok: true, message: "Password updated successfully." });
  })
);

export default router;

import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import formsRoutes from "../modules/forms/forms.routes.js";
import portalRoutes from "../modules/portal/portal.routes.js";
import publicRoutes from "../modules/public/public.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";
import healthRoutes from "../monitoring/health.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/forms", formsRoutes);
router.use("/portal", portalRoutes);
router.use("/public", publicRoutes);
router.use("/admin", adminRoutes);

export default router;

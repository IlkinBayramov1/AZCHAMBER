import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../core/AppError.js";

export function requireAuth(req, _res, next) {
  const token = req.cookies?.azc_token;
  if (!token) return next(new AppError(401, "Authentication required"));

  try {
    req.user = jwt.verify(token, env.JWT_SECRET);
    next();
  } catch {
    next(new AppError(401, "Invalid or expired session"));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, "Insufficient permissions"));
    }
    next();
  };
}

import { env } from "../config/env.js";

export function notFoundHandler(_req, res) {
  res.status(404).json({ ok: false, message: "Endpoint not found" });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const message = err.isOperational ? err.message : "Internal server error";

  if (status >= 500) {
    console.error("[ERROR]", err);
  }

  res.status(status).json({
    ok: false,
    message,
    ...(err.details ? { details: err.details } : {}),
    ...(env.NODE_ENV === "development" && !err.isOperational ? { stack: err.stack } : {}),
  });
}

import { config } from "./config.js";

const buckets = new Map();

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket.remoteAddress || "unknown";
}

function cleanup(now) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimit(req, group, { limit, windowMs }) {
  const now = Date.now();
  cleanup(now);
  const key = `${group}:${clientIp(req)}`;
  const current = buckets.get(key);
  const bucket = current && current.resetAt > now ? current : { count: 0, resetAt: now + windowMs };
  bucket.count += 1;
  buckets.set(key, bucket);
  if (bucket.count <= limit) return;
  const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  throw Object.assign(new Error("Too many requests. Try again later."), { statusCode: 429, retryAfter });
}

function sameOrigin(value, allowedOrigins) {
  if (!value) return true;
  try {
    return allowedOrigins.has(new URL(value).origin);
  } catch {
    return false;
  }
}

export function enforceSameOrigin(req, url) {
  if (config.nodeEnv !== "production") return;
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return;
  if (url.pathname === "/api/paystack/webhook") return;

  const allowedOrigins = new Set();
  if (config.appUrl) allowedOrigins.add(new URL(config.appUrl).origin);
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (host) allowedOrigins.add(`https://${host}`);

  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (sameOrigin(origin, allowedOrigins) && sameOrigin(referer, allowedOrigins)) return;
  throw Object.assign(new Error("Request origin is not allowed."), { statusCode: 403 });
}

export function applyRouteRateLimit(req, url) {
  if (req.method === "POST" && ["/api/auth/login", "/api/auth/register"].includes(url.pathname)) {
    rateLimit(req, "auth", { limit: 8, windowMs: 10 * 60 * 1000 });
  }
  if (req.method === "POST" && url.pathname === "/api/newsletter") {
    rateLimit(req, "newsletter", { limit: 10, windowMs: 60 * 60 * 1000 });
  }
  if (req.method === "POST" && ["/api/checkout/initialize", "/api/payments/verify"].includes(url.pathname)) {
    rateLimit(req, "checkout", { limit: 25, windowMs: 10 * 60 * 1000 });
  }
  if (req.method === "POST" && url.pathname === "/api/paystack/webhook") {
    rateLimit(req, "webhook", { limit: 120, windowMs: 60 * 1000 });
  }
}

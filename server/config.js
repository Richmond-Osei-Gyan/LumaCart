import { loadEnvFile } from "./env.js";

loadEnvFile();

const nodeEnv = process.env.NODE_ENV || "development";
const appUrl = process.env.APP_URL || (nodeEnv === "production" ? "" : `http://localhost:${process.env.PORT || 5173}`);

export const config = {
  port: Number(process.env.PORT || 5173),
  host: process.env.HOST || (nodeEnv === "production" ? "0.0.0.0" : "127.0.0.1"),
  nodeEnv,
  appUrl,
  paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || "",
  paystackSecretKey: process.env.PAYSTACK_SECRET_KEY || "",
  paystackWebhookSecret: process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY || "",
  enableDemoPayments: process.env.ENABLE_DEMO_PAYMENTS === "true",
  taxRate: Number(process.env.LUMACART_TAX_RATE || 0.075),
  freeDeliveryThreshold: Number(process.env.LUMACART_FREE_DELIVERY_THRESHOLD || 1200),
  deliveryFee: Number(process.env.LUMACART_DELIVERY_FEE || 35)
};

export function paymentMode() {
  if (config.enableDemoPayments && config.nodeEnv !== "production") return "demo";
  if (config.paystackPublicKey && config.paystackSecretKey) return "live";
  return "unconfigured";
}

function isPlaceholder(value) {
  return !value || /your-|example|placeholder|change-me/i.test(value);
}

function validateHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !["localhost", "127.0.0.1", "0.0.0.0"].includes(url.hostname);
  } catch {
    return false;
  }
}

export function validateProductionConfig() {
  if (config.nodeEnv !== "production") return;
  const failures = [];
  if (config.enableDemoPayments) failures.push("ENABLE_DEMO_PAYMENTS must be false in production.");
  if (!validateHttpsUrl(config.appUrl) || isPlaceholder(config.appUrl)) failures.push("APP_URL must be the public HTTPS Railway/custom domain URL.");
  if (!config.paystackPublicKey.startsWith("pk_live_") || isPlaceholder(config.paystackPublicKey)) {
    failures.push("PAYSTACK_PUBLIC_KEY must be a real live Paystack public key.");
  }
  if (!config.paystackSecretKey.startsWith("sk_live_") || isPlaceholder(config.paystackSecretKey)) {
    failures.push("PAYSTACK_SECRET_KEY must be a real live Paystack secret key.");
  }
  if (isPlaceholder(config.paystackWebhookSecret)) failures.push("PAYSTACK_WEBHOOK_SECRET must be set to the live Paystack secret used to sign webhooks.");
  if (!process.env.LUMACART_DB_PATH) failures.push("LUMACART_DB_PATH must point at mounted persistent storage, for example /data/lumacart-db.json.");
  if (process.env.LUMACART_DB_PATH && !process.env.LUMACART_DB_PATH.startsWith("/")) {
    failures.push("LUMACART_DB_PATH must be an absolute path in production.");
  }
  if (failures.length) {
    throw new Error(`Production configuration is not ready:\n- ${failures.join("\n- ")}`);
  }
}

import crypto from "node:crypto";
import { config } from "./config.js";

const baseUrl = "https://api.paystack.co";

async function paystackRequest(path, options = {}) {
  if (!config.paystackSecretKey) throw new Error("Paystack secret key is not configured.");
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.paystackSecretKey}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.status === false) {
    throw new Error(body.message || `Paystack request failed with ${response.status}`);
  }
  return body;
}

export async function initializeTransaction({ email, amount, reference, metadata }) {
  return paystackRequest("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email,
      amount: Math.round(amount * 100),
      currency: "GHS",
      reference,
      callback_url: `${config.appUrl}/#/payment-return?reference=${encodeURIComponent(reference)}`,
      metadata
    })
  });
}

export async function verifyTransaction(reference) {
  return paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);
}

export function verifyWebhookSignature(rawBody, signature) {
  if (!config.paystackWebhookSecret || !signature) return false;
  const hash = crypto.createHmac("sha512", config.paystackWebhookSecret).update(rawBody).digest("hex");
  const expected = Buffer.from(hash, "hex");
  const received = Buffer.from(String(signature), "hex");
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

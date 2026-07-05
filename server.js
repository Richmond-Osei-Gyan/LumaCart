import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { config, paymentMode, validateProductionConfig } from "./server/config.js";
import { calculateOrder, publicOrder, validateCheckout, validateEmail, visibleProduct } from "./server/commerce.js";
import { initializeTransaction, verifyTransaction, verifyWebhookSignature } from "./server/paystack.js";
import { publicDbPath, readDb, updateDb } from "./server/database.js";
import { readBody, sendError, sendJson, serveStatic } from "./server/http.js";
import {
  createSession,
  currentSession,
  ensureAuthCollections,
  expiredSessionCookie,
  hashPassword,
  normalizeEmail,
  publicCustomer,
  readSessionToken,
  sessionCookie,
  hashSessionToken,
  verifyPassword
} from "./server/auth.js";
import { applyRouteRateLimit, enforceSameOrigin } from "./server/security.js";

function cleanText(value, maxLength = 160) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function cleanCustomer(input = {}) {
  return {
    name: cleanText(input.name, 100),
    email: normalizeEmail(input.email).slice(0, 254),
    phone: cleanText(input.phone, 40),
    altPhone: cleanText(input.altPhone, 40),
    address: cleanText(input.address, 220),
    city: cleanText(input.city || "Accra", 80),
    region: cleanText(input.region || "Greater Accra", 80),
    country: cleanText(input.country || "Ghana", 80),
    digitalAddress: cleanText(input.digitalAddress, 80),
    deliveryMethod: cleanText(input.deliveryMethod || "Standard doorstep delivery", 80),
    deliveryWindow: cleanText(input.deliveryWindow || "Weekday daytime", 80),
    note: cleanText(input.note, 300)
  };
}

function orderId() {
  return `LC-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 6).toUpperCase()}`;
}

function paymentReference() {
  return `LC-${Date.now()}-${randomUUID().slice(0, 10)}`;
}

async function jsonInput(req) {
  const contentType = req.headers["content-type"] || "";
  if (req.method !== "GET" && contentType && !contentType.toLowerCase().includes("application/json")) {
    throw Object.assign(new Error("Content-Type must be application/json."), { statusCode: 415 });
  }
  const raw = await readBody(req);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), { statusCode: 400 });
  }
}

async function api(req, res) {
  const url = new URL(req.url, config.appUrl);
  enforceSameOrigin(req, url);
  applyRouteRateLimit(req, url);

  if (req.method === "GET" && url.pathname === "/api/health") {
    const db = await readDb();
    sendJson(res, 200, {
      ok: true,
      products: db.products.length,
      paymentMode: paymentMode(),
      persistentStorage: Boolean(process.env.LUMACART_DB_PATH && publicDbPath().startsWith("/"))
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/config") {
    sendJson(res, 200, {
      appName: "LumaCart",
      currency: "GHS",
      paystackPublicKey: config.paystackPublicKey,
      paymentMode: paymentMode(),
      demoPaymentsEnabled: config.enableDemoPayments && config.nodeEnv !== "production"
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    const body = await jsonInput(req);
    const customerInput = cleanCustomer(body);
    const email = customerInput.email;
    const password = String(body.password || "");
    if (!customerInput.name) return sendError(res, 422, "Full name is required.");
    if (!validateEmail(email)) return sendError(res, 422, "Enter a valid email address.");
    if (password.length < 8) return sendError(res, 422, "Password must be at least 8 characters.");
    if (password.length > 256) return sendError(res, 422, "Password is too long.");
    const result = await updateDb((db) => {
      ensureAuthCollections(db);
      if (db.customers.some((customer) => customer.email === email)) {
        throw Object.assign(new Error("An account already exists for this email."), { statusCode: 409 });
      }
      const customer = {
        id: `customer-${randomUUID()}`,
        name: customerInput.name,
        email,
        phone: customerInput.phone,
        altPhone: customerInput.altPhone,
        address: customerInput.address,
        city: customerInput.city,
        region: customerInput.region,
        country: customerInput.country,
        digitalAddress: customerInput.digitalAddress,
        deliveryMethod: customerInput.deliveryMethod,
        deliveryWindow: customerInput.deliveryWindow,
        addresses: customerInput.address
          ? [
              {
                name: "Primary delivery",
                phone: customerInput.phone,
                altPhone: customerInput.altPhone,
                address: customerInput.address,
                city: customerInput.city,
                region: customerInput.region,
                country: customerInput.country,
                digitalAddress: customerInput.digitalAddress,
                createdAt: Date.now()
              }
            ]
          : [],
        passwordHash: hashPassword(password),
        createdAt: Date.now()
      };
      db.customers.push(customer);
      const session = createSession(db, customer.id);
      return { customer, session };
    });
    res.setHeader("Set-Cookie", sessionCookie(result.session.token));
    sendJson(res, 201, { customer: publicCustomer(result.customer) });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    const body = await jsonInput(req);
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");
    const result = await updateDb((db) => {
      ensureAuthCollections(db);
      const customer = db.customers.find((entry) => entry.email === email);
      if (!customer || !verifyPassword(password, customer.passwordHash)) {
        throw Object.assign(new Error("Email or password is incorrect."), { statusCode: 401 });
      }
      const session = createSession(db, customer.id);
      return { customer, session };
    });
    res.setHeader("Set-Cookie", sessionCookie(result.session.token));
    sendJson(res, 200, { customer: publicCustomer(result.customer) });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/me") {
    const db = await readDb();
    const auth = currentSession(req, db);
    if (!auth) return sendError(res, 401, "Sign in to continue.");
    sendJson(res, 200, { customer: publicCustomer(auth.customer) });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/logout") {
    const rawToken = readSessionToken(req);
    const fallbackTokenHash = rawToken ? hashSessionToken(rawToken) : "";
    await updateDb((db) => {
      const auth = currentSession(req, db);
      if (auth) db.sessions = db.sessions.filter((session) => session.tokenHash !== auth.session.tokenHash);
      if (!auth && rawToken) db.sessions = db.sessions.filter((session) => session.token !== rawToken && session.tokenHash !== fallbackTokenHash);
    });
    res.setHeader("Set-Cookie", expiredSessionCookie());
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/products") {
    const db = await readDb();
    sendJson(res, 200, { products: db.products.map(visibleProduct) });
    return;
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/products/")) {
    const id = decodeURIComponent(url.pathname.replace("/api/products/", ""));
    const db = await readDb();
    const product = db.products.find((item) => item.id === id || item.slug === id);
    if (!product) return sendError(res, 404, "Product was not found.");
    sendJson(res, 200, { product: visibleProduct(product) });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/orders") {
    const db = await readDb();
    const auth = currentSession(req, db);
    if (!auth) return sendError(res, 401, "Sign in to view order history.");
    const orders = db.orders.filter((order) => order.customerId === auth.customer.id);
    sendJson(res, 200, { orders: orders.map(publicOrder) });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/newsletter") {
    const body = await jsonInput(req);
    const email = normalizeEmail(body.email).slice(0, 254);
    if (!validateEmail(email)) return sendError(res, 422, "Enter a valid email address.");
    await updateDb((db) => {
      if (!db.newsletter.some((entry) => entry.email === email)) db.newsletter.push({ email, createdAt: Date.now() });
    });
    sendJson(res, 201, { ok: true });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/checkout/initialize") {
    const body = await jsonInput(req);
    body.customer = cleanCustomer(body.customer);
    const result = await updateDb(async (db) => {
      const auth = currentSession(req, db);
      if (!auth) throw Object.assign(new Error("Sign in before checkout."), { statusCode: 401 });
      const mode = paymentMode();
      if (mode === "unconfigured") {
        throw Object.assign(new Error("Payments are not configured. Set PAYSTACK_PUBLIC_KEY and PAYSTACK_SECRET_KEY before accepting checkout."), {
          statusCode: 503
        });
      }
      const errors = validateCheckout(body);
      if (errors.length) throw Object.assign(new Error("Checkout details need attention."), { statusCode: 422, details: errors });
      const calculation = calculateOrder(db, body.items, body.promoCode);
      const reference = paymentReference();
      auth.customer.name = body.customer.name;
      auth.customer.phone = body.customer.phone;
      auth.customer.address = body.customer.address;
      auth.customer.city = body.customer.city;
      auth.customer.region = body.customer.region;
      auth.customer.country = body.customer.country;
      auth.customer.digitalAddress = body.customer.digitalAddress;
      auth.customer.deliveryMethod = body.customer.deliveryMethod;
      auth.customer.deliveryWindow = body.customer.deliveryWindow;
      auth.customer.addresses = Array.isArray(auth.customer.addresses) ? auth.customer.addresses : [];
      if (!auth.customer.addresses.some((entry) => entry.address === body.customer.address)) {
        auth.customer.addresses.unshift({
          name: "Primary delivery",
          phone: body.customer.phone,
          altPhone: body.customer.altPhone,
          address: body.customer.address,
          city: body.customer.city,
          region: body.customer.region,
          country: body.customer.country,
          digitalAddress: body.customer.digitalAddress,
          createdAt: Date.now()
        });
        auth.customer.addresses = auth.customer.addresses.slice(0, 4);
      }
      const order = {
        id: orderId(),
        customerId: auth.customer.id,
        items: calculation.items,
        promoCode: calculation.promoCode,
        totals: calculation.totals,
        paymentState: mode === "demo" ? "paid" : "pending",
        paymentReference: reference,
        status: mode === "demo" ? "paid" : "pending",
        customer: body.customer,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        eta: Date.now() + 1000 * 60 * 60 * 24 * 4
      };
      db.orders.unshift(order);
      db.payments.unshift({
        reference,
        orderId: order.id,
        customerId: auth.customer.id,
        amount: calculation.totals.total,
        status: mode === "demo" ? "success" : "pending",
        provider: "paystack",
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      if (mode === "demo") return { order, payment: { mode, reference } };
      const transaction = await initializeTransaction({
        email: body.customer.email,
        amount: calculation.totals.total,
        reference,
        metadata: { orderId: order.id, customerId: auth.customer.id }
      });
      return {
        order,
        payment: {
          mode,
          reference,
          publicKey: config.paystackPublicKey,
          authorizationUrl: transaction.data.authorization_url,
          accessCode: transaction.data.access_code
        }
      };
    });
    sendJson(res, 201, { order: publicOrder(result.order), payment: result.payment });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/payments/verify") {
    const body = await jsonInput(req);
    if (!body.reference) return sendError(res, 422, "Payment reference is required.");
    const mode = paymentMode();
    const result = await updateDb(async (db) => {
      const auth = currentSession(req, db);
      if (!auth) throw Object.assign(new Error("Sign in to verify payment."), { statusCode: 401 });
      const order = db.orders.find((entry) => entry.paymentReference === body.reference || entry.id === body.orderId);
      if (!order) throw new Error("Order was not found for this payment reference.");
      if (order.customerId !== auth.customer.id) throw Object.assign(new Error("This order does not belong to the signed-in account."), { statusCode: 403 });
      let verified = mode === "demo" && order.paymentState === "paid";
      let providerPayload = null;
      if (mode === "live") {
        const response = await verifyTransaction(body.reference);
        providerPayload = response.data;
        verified = response.data.status === "success" && response.data.amount === Math.round(order.totals.total * 100);
      }
      order.paymentState = verified ? "paid" : "failed";
      order.status = verified ? "paid" : "cancelled";
      order.updatedAt = Date.now();
      const payment = db.payments.find((entry) => entry.reference === order.paymentReference);
      if (payment) {
        payment.status = verified ? "success" : "failed";
        payment.providerPayload = providerPayload;
        payment.updatedAt = Date.now();
      }
      return { order, verified };
    });
    sendJson(res, 200, { order: publicOrder(result.order), verified: result.verified });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/paystack/webhook") {
    const raw = await readBody(req);
    if (!verifyWebhookSignature(raw, req.headers["x-paystack-signature"])) {
      return sendError(res, 401, "Invalid webhook signature.");
    }
    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      return sendError(res, 400, "Webhook body must be valid JSON.");
    }
    await updateDb((db) => {
      const reference = event.data?.reference;
      const order = db.orders.find((entry) => entry.paymentReference === reference);
      const payment = db.payments.find((entry) => entry.reference === reference);
      if (!order) return;
      const amountMatches = Number(event.data?.amount) === Math.round(order.totals.total * 100);
      const success = event.event === "charge.success" && event.data?.status === "success" && amountMatches;
      order.paymentState = success ? "paid" : order.paymentState;
      order.status = success ? "paid" : order.status;
      order.updatedAt = Date.now();
      if (payment) {
        payment.status = success ? "success" : payment.status;
        payment.providerPayload = event.data;
        payment.updatedAt = Date.now();
      }
    });
    sendJson(res, 200, { ok: true });
    return;
  }

  sendError(res, 404, "API route was not found.");
}

const server = createServer(async (req, res) => {
  try {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.dummyjson.com https://dummyjson.com https://upload.wikimedia.org; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
    );
    if (config.nodeEnv === "production") res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    if (req.url.startsWith("/api/")) await api(req, res);
    else await serveStatic(req, res);
  } catch (error) {
    const status = error.statusCode || 500;
    if (status >= 500) console.error(error);
    if (error.retryAfter) res.setHeader("Retry-After", String(error.retryAfter));
    const message = status >= 500 && config.nodeEnv === "production" ? "Unexpected server error." : error.message || "Unexpected server error.";
    sendError(res, status, message, error.details);
  }
});

validateProductionConfig();

server.listen(config.port, config.host, () => {
  console.log(`LumaCart running on http://${config.host}:${config.port}`);
  console.log(`Payment mode: ${paymentMode()}`);
});

import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SESSION_TTL = 1000 * 60 * 60 * 24 * 14;
const SESSION_MAX_AGE_SECONDS = Math.floor(SESSION_TTL / 1000);
export const SESSION_COOKIE_NAME = "__Host-lumacart_session";
const DEMO_EMAIL = "demo@lumacart.test";

function shouldSeedDemoUser() {
  return process.env.NODE_ENV !== "production" && process.env.LUMACART_SEED_DEMO_USER !== "false";
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored = "") {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === candidate.length && timingSafeEqual(candidate, expected);
}

export function publicCustomer(customer) {
  if (!customer) return null;
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    altPhone: customer.altPhone || "",
    address: customer.address || "",
    city: customer.city || "Accra",
    region: customer.region || "Greater Accra",
    country: customer.country || "Ghana",
    digitalAddress: customer.digitalAddress || "",
    deliveryMethod: customer.deliveryMethod || "Standard doorstep delivery",
    deliveryWindow: customer.deliveryWindow || "Weekday daytime",
    addresses: Array.isArray(customer.addresses) ? customer.addresses : [],
    createdAt: customer.createdAt
  };
}

export function demoCustomer() {
  return {
    id: "demo-customer",
    name: "Ama Mensah",
    email: "demo@lumacart.test",
    phone: "+233 24 000 0000",
    altPhone: "+233 55 000 0000",
    address: "15 Independence Avenue, Osu, Accra",
    city: "Accra",
    region: "Greater Accra",
    country: "Ghana",
    digitalAddress: "GA-123-4567",
    deliveryMethod: "Standard doorstep delivery",
    deliveryWindow: "Weekday daytime",
    addresses: [
      {
        name: "Home",
        phone: "+233 24 000 0000",
        altPhone: "+233 55 000 0000",
        address: "15 Independence Avenue, Osu, Accra",
        city: "Accra",
        region: "Greater Accra",
        country: "Ghana",
        digitalAddress: "GA-123-4567",
        createdAt: Date.now()
      }
    ],
    passwordHash: hashPassword("demo1234", "lumacart-demo-salt"),
    createdAt: Date.now()
  };
}

export function ensureAuthCollections(db, options = {}) {
  const seedDemo = options.seedDemo ?? shouldSeedDemoUser();
  db.customers = Array.isArray(db.customers) ? db.customers : [];
  db.sessions = Array.isArray(db.sessions) ? db.sessions : [];
  if (seedDemo && !db.customers.some((customer) => customer.email === DEMO_EMAIL)) db.customers.push(demoCustomer());
}

export function createSession(db, customerId) {
  ensureAuthCollections(db);
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const session = {
    tokenHash,
    customerId,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL
  };
  db.sessions.unshift(session);
  db.sessions = db.sessions.filter((entry) => entry.expiresAt > Date.now()).slice(0, 120);
  return { ...session, token };
}

export function hashSessionToken(token) {
  return createHash("sha256").update(String(token || "")).digest("hex");
}

export function sessionCookie(token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function expiredSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

export function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(index + 1).trim());
      } catch {
        return "";
      }
    }
  }
  return "";
}

export function readBearerToken(req) {
  const header = req.headers.authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : "";
}

export function readSessionToken(req) {
  return readCookie(req, SESSION_COOKIE_NAME) || readBearerToken(req);
}

export function currentSession(req, db) {
  ensureAuthCollections(db);
  const token = readSessionToken(req);
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  db.sessions = db.sessions.filter((entry) => entry.expiresAt > Date.now());
  const session = db.sessions.find((entry) => entry.tokenHash === tokenHash || entry.token === token);
  if (!session) return null;
  if (!session.tokenHash) session.tokenHash = tokenHash;
  delete session.token;
  const customer = db.customers.find((entry) => entry.id === session.customerId);
  if (!customer) return null;
  return { session, customer };
}

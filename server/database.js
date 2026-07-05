import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_PRODUCT_COUNT, generateProducts } from "../src/data.js";
import { demoCustomer, ensureAuthCollections } from "./auth.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.LUMACART_DB_PATH || join(__dirname, "..", "data", "lumacart-db.json");
const DB_VERSION = 5;
let updateQueue = Promise.resolve();

const demoOrders = [
  {
    id: "LC-48392011",
    customerId: "demo-customer",
    items: [
      { productId: "LC-0271", quantity: 1, price: 20400 },
      { productId: "LC-0046", quantity: 1, price: 3130 }
    ],
    totals: { subtotal: 23530, productDiscount: 0, promoDiscount: 0, delivery: 0, tax: 1765, total: 25295 },
    paymentState: "paid",
    paymentReference: "DEMO-HISTORY-1",
    status: "delivered",
    customer: {},
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 18,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 12,
    eta: Date.now() - 1000 * 60 * 60 * 24 * 12
  },
  {
    id: "LC-71204588",
    customerId: "demo-customer",
    items: [
      { productId: "LC-0451", quantity: 1, price: 4600 },
      { productId: "LC-0316", quantity: 1, price: 2090 }
    ],
    totals: { subtotal: 6690, productDiscount: 0, promoDiscount: 0, delivery: 0, tax: 502, total: 7192 },
    paymentState: "paid",
    paymentReference: "DEMO-HISTORY-3",
    status: "out for delivery",
    customer: {},
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
    eta: Date.now() + 1000 * 60 * 60 * 12
  }
];

function createInitialDb() {
  const seedDemo = process.env.NODE_ENV !== "production";
  return {
    version: DB_VERSION,
    currency: "GHS",
    seededAt: new Date().toISOString(),
    products: generateProducts(DEFAULT_PRODUCT_COUNT),
    customers: seedDemo ? [demoCustomer()] : [],
    sessions: [],
    orders: seedDemo ? demoOrders : [],
    payments: [],
    carts: [],
    wishlists: [],
    newsletter: []
  };
}

function removeProductionDemoData(db) {
  if (process.env.NODE_ENV !== "production") return false;
  const before = JSON.stringify({
    customers: db.customers,
    sessions: db.sessions,
    orders: db.orders,
    payments: db.payments
  });
  db.customers = db.customers.filter((customer) => customer.id !== "demo-customer" && customer.email !== "demo@lumacart.test");
  db.sessions = db.sessions.filter((session) => session.customerId !== "demo-customer");
  db.orders = db.orders.filter((order) => order.customerId !== "demo-customer" && !String(order.paymentReference || "").startsWith("DEMO-"));
  db.payments = db.payments.filter((payment) => payment.customerId !== "demo-customer" && !String(payment.reference || "").startsWith("DEMO-"));
  return before !== JSON.stringify({
    customers: db.customers,
    sessions: db.sessions,
    orders: db.orders,
    payments: db.payments
  });
}

export async function readDb() {
  try {
    const content = await readFile(dbPath, "utf8");
    const db = JSON.parse(content);
    ensureAuthCollections(db, { seedDemo: process.env.NODE_ENV !== "production" });
    const removedDemoData = removeProductionDemoData(db);
    if (
      db.version !== DB_VERSION ||
      db.currency !== "GHS" ||
      !Array.isArray(db.products) ||
      db.products.length < DEFAULT_PRODUCT_COUNT
    ) {
      db.version = DB_VERSION;
      db.currency = "GHS";
      db.seededAt = new Date().toISOString();
      db.products = generateProducts(DEFAULT_PRODUCT_COUNT);
      db.orders = Array.isArray(db.orders) ? db.orders : process.env.NODE_ENV !== "production" ? demoOrders : [];
      db.payments = Array.isArray(db.payments) ? db.payments : [];
      db.carts = Array.isArray(db.carts) ? db.carts : [];
      db.wishlists = Array.isArray(db.wishlists) ? db.wishlists : [];
      await writeDb(db);
    } else if (removedDemoData) {
      await writeDb(db);
    }
    return db;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const db = createInitialDb();
    await writeDb(db);
    return db;
  }
}

export async function writeDb(db) {
  await mkdir(dirname(dbPath), { recursive: true, mode: 0o700 });
  const tempPath = `${dbPath}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempPath, JSON.stringify(db, null, 2), { mode: 0o600 });
  await rename(tempPath, dbPath);
}

export async function updateDb(mutator) {
  const run = async () => {
    const db = await readDb();
    const result = await mutator(db);
    await writeDb(db);
    return result;
  };
  const result = updateQueue.then(run, run);
  updateQueue = result.catch(() => {});
  return result;
}

export function publicDbPath() {
  return dbPath;
}

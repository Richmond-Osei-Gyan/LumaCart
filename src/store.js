import { findProduct } from "./data.js";

const defaultProfile = {
  name: "",
  email: "",
  phone: "+233 ",
  altPhone: "",
  address: "",
  city: "Accra",
  region: "Greater Accra",
  country: "Ghana",
  digitalAddress: "",
  deliveryMethod: "Standard doorstep delivery",
  deliveryWindow: "Weekday daytime"
};

const initialState = {
  auth: null,
  customerId: "",
  cart: [],
  saved: [],
  wishlist: [],
  promoCode: "",
  orders: [],
  addresses: [],
  profile: { ...defaultProfile },
  recent: []
};

const key = "lumacart-state-v2";
let listeners = [];

function load() {
  try {
    const loaded = { ...initialState, ...JSON.parse(localStorage.getItem(key)) };
    loaded.profile = { ...defaultProfile, ...(loaded.profile || {}) };
    loaded.addresses = Array.isArray(loaded.addresses) ? loaded.addresses : [];
    loaded.customerId = loaded.auth?.customerId || "";
    if (loaded.auth?.token) {
      loaded.auth = loaded.auth.customerId ? { customerId: loaded.auth.customerId, email: loaded.auth.email } : null;
    }
    return loaded;
  } catch {
    return { ...initialState, profile: { ...defaultProfile } };
  }
}

export let state = load();
localStorage.setItem(key, JSON.stringify(state));

function save() {
  localStorage.setItem(key, JSON.stringify(state));
  listeners.forEach((listener) => listener(state));
}

export function subscribe(listener) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((item) => item !== listener);
  };
}

export function isAuthenticated() {
  return Boolean(state.auth?.customerId);
}

export function toast(message, type = "success") {
  window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message, type } }));
}

export function requireAuth(intent = {}) {
  if (isAuthenticated()) return true;
  window.dispatchEvent(new CustomEvent("lumacart:auth-required", { detail: intent }));
  toast("Sign in or create an account to continue.", "info");
  return false;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || "Request failed.");
    error.details = body.details;
    error.status = response.status;
    throw error;
  }
  return body;
}

function applySession(body) {
  state.auth = {
    customerId: body.customer?.id,
    email: body.customer?.email
  };
  state.customerId = body.customer?.id || "";
  state.profile = {
    ...defaultProfile,
    name: body.customer?.name || "",
    email: body.customer?.email || "",
    phone: body.customer?.phone || "+233 ",
    altPhone: body.customer?.altPhone || "",
    address: body.customer?.address || "",
    city: body.customer?.city || "Accra",
    region: body.customer?.region || "Greater Accra",
    country: body.customer?.country || "Ghana",
    digitalAddress: body.customer?.digitalAddress || "",
    deliveryMethod: body.customer?.deliveryMethod || "Standard doorstep delivery",
    deliveryWindow: body.customer?.deliveryWindow || "Weekday daytime"
  };
  state.addresses = Array.isArray(body.customer?.addresses) ? body.customer.addresses : [];
  save();
  window.dispatchEvent(new CustomEvent("lumacart:auth-success"));
}

export async function login(credentials) {
  const body = await api("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });
  applySession(body);
  toast(`Welcome back, ${state.profile.name || "shopper"}.`);
  await syncOrders();
  return body.customer;
}

export async function register(details) {
  const body = await api("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(details)
  });
  applySession(body);
  toast("Your LumaCart account is ready.");
  await syncOrders();
  return body.customer;
}

export async function logout() {
  try {
    if (state.auth?.customerId) {
      await api("/api/auth/logout", { method: "POST", body: JSON.stringify({}) });
    }
  } catch {
    // Local sign-out should still complete if the network request fails.
  }
  state.auth = null;
  state.customerId = "";
  state.cart = [];
  state.saved = [];
  state.wishlist = [];
  state.orders = [];
  state.addresses = [];
  state.promoCode = "";
  state.profile = { ...defaultProfile };
  toast("Signed out.", "info");
  save();
}

export async function refreshSession() {
  try {
    const body = await api("/api/auth/me");
    applySession({ customer: body.customer });
    return body.customer;
  } catch {
    state.auth = null;
    state.customerId = "";
    state.orders = [];
    save();
    return null;
  }
}

export function addRecent(productId, action) {
  state.recent = [{ productId, action, at: Date.now() }, ...state.recent.filter((item) => item.productId !== productId)].slice(0, 8);
}

export function addToCart(productId, quantity = 1) {
  if (!requireAuth({ action: "add-cart", id: productId, quantity })) return false;
  const product = findProduct(productId);
  if (!product || product.stock <= 0) {
    toast("This item is currently out of stock.", "error");
    return false;
  }
  const existing = state.cart.find((item) => item.productId === productId);
  if (existing) existing.quantity = Math.min(existing.quantity + quantity, product.stock);
  else state.cart.push({ productId, quantity });
  addRecent(productId, "Added to cart");
  toast(`${product.name} added to cart.`);
  save();
  return true;
}

export function removeFromCart(productId) {
  if (!requireAuth({ action: "cart" })) return false;
  state.cart = state.cart.filter((item) => item.productId !== productId);
  toast("Item removed from cart.", "info");
  save();
  return true;
}

export function updateQuantity(productId, quantity) {
  if (!requireAuth({ action: "cart" })) return false;
  const product = findProduct(productId);
  const item = state.cart.find((entry) => entry.productId === productId);
  if (!item || !product) return false;
  item.quantity = Math.max(1, Math.min(Number(quantity), product.stock));
  save();
  return true;
}

export function saveForLater(productId) {
  if (!requireAuth({ action: "cart" })) return false;
  if (!state.saved.includes(productId)) state.saved.push(productId);
  state.cart = state.cart.filter((item) => item.productId !== productId);
  toast("Saved for later.");
  save();
  return true;
}

export function moveSavedToCart(productId) {
  if (!requireAuth({ action: "wishlist" })) return false;
  state.saved = state.saved.filter((id) => id !== productId);
  return addToCart(productId);
}

export function toggleWishlist(productId) {
  if (!requireAuth({ action: "wishlist", id: productId })) return false;
  const product = findProduct(productId);
  const active = state.wishlist.includes(productId);
  state.wishlist = active ? state.wishlist.filter((id) => id !== productId) : [...state.wishlist, productId];
  addRecent(productId, active ? "Removed from wishlist" : "Added to wishlist");
  toast(active ? "Removed from wishlist." : `${product?.name || "Product"} added to wishlist.`);
  save();
  return true;
}

export function cartDetails() {
  const items = state.cart
    .map((item) => ({ ...item, product: findProduct(item.productId) }))
    .filter((item) => item.product);
  const subtotal = items.reduce((sum, item) => sum + (item.product.salePrice || item.product.price) * item.quantity, 0);
  const discount = items.reduce((sum, item) => sum + (item.product.price - (item.product.salePrice || item.product.price)) * item.quantity, 0);
  const promoDiscount = state.promoCode === "LUMA10" ? Math.round(subtotal * 0.1) : 0;
  const delivery = subtotal > 1200 || subtotal === 0 ? 0 : 35;
  const taxable = Math.max(0, subtotal - promoDiscount);
  const tax = Math.round(taxable * 0.075);
  const total = taxable + delivery + tax;
  return { items, subtotal, discount, promoDiscount, delivery, tax, total, count: items.reduce((sum, item) => sum + item.quantity, 0) };
}

export function clearCart() {
  if (!requireAuth({ action: "cart" })) return false;
  state.cart = [];
  toast("Cart cleared.", "info");
  save();
  return true;
}

export function applyPromo(code) {
  if (!requireAuth({ action: "cart" })) return false;
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) {
    state.promoCode = "";
    toast("Promo code removed.", "info");
    save();
    return true;
  }
  if (normalized !== "LUMA10") {
    toast("That promo code is not valid.", "error");
    return false;
  }
  state.promoCode = normalized;
  toast("Promo code LUMA10 applied.");
  save();
  return true;
}

export async function syncOrders() {
  if (!isAuthenticated()) {
    state.orders = [];
    save();
    return [];
  }
  try {
    const body = await api("/api/orders");
    if (Array.isArray(body.orders)) {
      state.orders = body.orders;
      save();
      return body.orders;
    }
  } catch (error) {
    if (error.status === 401) {
      state.auth = null;
      state.customerId = "";
      state.orders = [];
      save();
    } else {
      toast("Could not refresh order history. Showing saved orders.", "error");
    }
  }
  return state.orders;
}

export async function initializeCheckout(customer) {
  if (!requireAuth({ action: "checkout" })) throw new Error("Sign in before checkout.");
  const cart = cartDetails();
  if (!cart.items.length) throw new Error("Your cart is empty.");
  const payload = {
    customer,
    promoCode: state.promoCode,
    items: cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity }))
  };
  const body = await api("/api/checkout/initialize", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  state.orders = [body.order, ...state.orders.filter((order) => order.id !== body.order.id)];
  state.profile = { ...state.profile, ...customer };
  if (customer.address && !state.addresses.some((entry) => entry.address === customer.address)) {
    state.addresses = [{ name: "Primary delivery", ...state.profile, ...customer, createdAt: Date.now() }, ...state.addresses].slice(0, 4);
  }
  save();
  return body;
}

export async function verifyPayment(reference, orderId) {
  if (!requireAuth({ action: "checkout" })) throw new Error("Sign in to verify this payment.");
  const body = await api("/api/payments/verify", {
    method: "POST",
    body: JSON.stringify({ reference, orderId })
  });
  state.orders = [body.order, ...state.orders.filter((order) => order.id !== body.order.id)];
  if (body.verified) {
    state.cart = [];
    state.promoCode = "";
    toast("Payment verified. Order completed.", "success");
    window.dispatchEvent(new CustomEvent("lumacart:success-burst"));
  } else {
    toast("Payment could not be verified.", "error");
  }
  save();
  return body;
}

export function resetDemoState() {
  state = { ...initialState, cart: [], saved: [], wishlist: [], promoCode: "", recent: [], profile: { ...defaultProfile } };
  save();
}

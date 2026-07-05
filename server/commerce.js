import { config } from "./config.js";

export function visibleProduct(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    categoryAccent: product.categoryAccent,
    subcategory: product.subcategory,
    brand: product.brand,
    price: product.price,
    salePrice: product.salePrice,
    discountPercent: product.discountPercent,
    rating: product.rating,
    reviews: product.reviews,
    stock: product.stock,
    image: product.image,
    gallery: product.gallery,
    description: product.description,
    longDescription: product.longDescription,
    tags: product.tags,
    createdAt: product.createdAt,
    sold: product.sold,
    deliveryDays: product.deliveryDays
  };
}

export function getProduct(db, idOrSlug) {
  return db.products.find((product) => product.id === idOrSlug || product.slug === idOrSlug);
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function validateCheckout(input) {
  const errors = [];
  const customer = input?.customer || {};
  const items = Array.isArray(input?.items) ? input.items : [];
  if (!String(customer.name || "").trim()) errors.push("Full name is required.");
  if (!validateEmail(customer.email)) errors.push("A valid email is required.");
  if (!String(customer.phone || "").trim()) errors.push("Phone number is required.");
  if (!String(customer.address || "").trim()) errors.push("Delivery address is required.");
  if (!String(customer.city || "").trim()) errors.push("City is required.");
  if (!String(customer.region || "").trim()) errors.push("Region is required.");
  if (!String(customer.deliveryMethod || "").trim()) errors.push("Delivery method is required.");
  if (!String(customer.deliveryWindow || "").trim()) errors.push("Delivery window is required.");
  if (!items.length) errors.push("Cart is empty.");
  return errors;
}

export function calculateOrder(db, items, promoCode = "") {
  const normalizedItems = [];
  for (const item of items) {
    const product = getProduct(db, item.productId);
    if (!product) throw new Error(`Product ${item.productId} was not found.`);
    const quantity = Math.max(1, Math.min(Number(item.quantity || 1), product.stock));
    if (product.stock <= 0) throw new Error(`${product.name} is out of stock.`);
    normalizedItems.push({
      productId: product.id,
      quantity,
      price: product.salePrice || product.price,
      name: product.name
    });
  }
  const subtotal = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productDiscount = normalizedItems.reduce((sum, item) => {
    const product = getProduct(db, item.productId);
    return sum + (product.price - (product.salePrice || product.price)) * item.quantity;
  }, 0);
  const promo = String(promoCode || "").trim().toUpperCase();
  const promoDiscount = promo === "LUMA10" ? Math.round(subtotal * 0.1) : 0;
  const delivery = subtotal > config.freeDeliveryThreshold || subtotal === 0 ? 0 : config.deliveryFee;
  const taxable = Math.max(0, subtotal - promoDiscount);
  const tax = Math.round(taxable * config.taxRate);
  return {
    items: normalizedItems,
    promoCode: promo === "LUMA10" ? promo : "",
    totals: {
      subtotal,
      productDiscount,
      promoDiscount,
      delivery,
      tax,
      total: taxable + delivery + tax
    }
  };
}

export function publicOrder(order) {
  return {
    id: order.id,
    customerId: order.customerId,
    items: order.items,
    totals: order.totals,
    total: order.totals?.total || order.total || 0,
    paymentState: order.paymentState,
    paymentReference: order.paymentReference,
    status: order.status,
    customer: {
      name: order.customer?.name,
      email: order.customer?.email,
      phone: order.customer?.phone,
      altPhone: order.customer?.altPhone,
      address: order.customer?.address,
      city: order.customer?.city,
      region: order.customer?.region,
      country: order.customer?.country,
      digitalAddress: order.customer?.digitalAddress,
      deliveryMethod: order.customer?.deliveryMethod,
      deliveryWindow: order.customer?.deliveryWindow,
      note: order.customer?.note
    },
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    eta: order.eta
  };
}

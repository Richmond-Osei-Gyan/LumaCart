import { findProduct, formatMoney, getCategories, products, relatedProducts } from "./data.js";
import {
  addToCart,
  applyPromo,
  cartDetails,
  clearCart,
  initializeCheckout,
  isAuthenticated,
  login,
  logout,
  moveSavedToCart,
  refreshSession,
  register,
  removeFromCart,
  requireAuth,
  saveForLater,
  state,
  subscribe,
  syncOrders,
  toggleWishlist,
  updateQuantity,
  verifyPayment
} from "./store.js";

const app = document.querySelector("#app");
const PAGE_SIZE = 96;
const PRODUCT_COUNT = products.length;
const PRODUCT_COUNT_LABEL = PRODUCT_COUNT.toLocaleString();
const DEPARTMENT_COUNT = getCategories().length;
let lastOrderId = null;
let appConfig = { paymentMode: "loading", paystackPublicKey: "" };
let authOpen = false;
let authMode = "login";
let pendingIntent = null;
const verifyingReferences = new Set();

const qs = () => new URLSearchParams(location.hash.split("?")[1] || "");
const route = () => (location.hash.replace("#", "").split("?")[0] || "/");
const esc = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const go = (path) => {
  location.hash = path;
};

function icon(name, className = "") {
  const paths = {
    search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>',
    "shopping-cart": '<circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.5 3h3l2.3 12.4a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 8H6.4"></path>',
    heart: '<path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.1-7.1l.4.4.4-.4a5 5 0 1 1 7.1 7.1Z"></path>',
    user: '<circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path>',
    x: '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>',
    filter: '<path d="M3 5h18"></path><path d="M6 12h12"></path><path d="M10 19h4"></path>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2l-5-4.9 6.9-1L12 2Z"></path>',
    truck: '<path d="M14 18V6H3v12h11Z"></path><path d="M14 9h4l3 4v5h-7"></path><circle cx="7" cy="18" r="2"></circle><circle cx="18" cy="18" r="2"></circle>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path>',
    "credit-card": '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 10h18"></path><path d="M7 15h4"></path>',
    package: '<path d="m7.5 4.3 9 5.2"></path><path d="m21 8-9 5-9-5"></path><path d="M3 8v8l9 5 9-5V8l-9-5-9 5Z"></path><path d="M12 13v8"></path>',
    "map-pin": '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="M16 17l5-5-5-5"></path><path d="M21 12H9"></path>',
    check: '<path d="m20 6-11 11-5-5"></path>',
    plus: '<path d="M12 5v14"></path><path d="M5 12h14"></path>',
    minus: '<path d="M5 12h14"></path>',
    trash: '<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 15H6L5 6"></path>',
    home: '<path d="m3 10 9-7 9 7"></path><path d="M5 10v10h14V10"></path><path d="M9 20v-6h6v6"></path>',
    clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
    wallet: '<path d="M4 7h16v12H4a2 2 0 0 1-2-2V5a2 2 0 0 0 2 2Z"></path><path d="M16 12h4"></path>',
    "shopping-basket": '<path d="m6 9 6-6 6 6"></path><path d="M3 10h18l-2 10H5L3 10Z"></path>',
    smartphone: '<rect x="7" y="2" width="10" height="20" rx="2"></rect><path d="M11 18h2"></path>',
    sparkles: '<path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3Z"></path><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"></path>',
    armchair: '<path d="M6 11V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4"></path><path d="M4 13h16v5H4z"></path><path d="M6 18v3"></path><path d="M18 18v3"></path>',
    plug: '<path d="M12 22v-5"></path><path d="M9 8V2"></path><path d="M15 8V2"></path><path d="M6 8h12v4a6 6 0 0 1-12 0V8Z"></path>',
    speaker: '<rect x="5" y="3" width="14" height="18" rx="2"></rect><circle cx="12" cy="15" r="3"></circle><path d="M12 7h.01"></path>',
    laptop: '<path d="M4 5h16v11H4z"></path><path d="M2 19h20"></path>',
    shirt: '<path d="M8 4 4 6l2 5 2-1v10h8V10l2 1 2-5-4-2-4 3-4-3Z"></path>',
    dumbbell: '<path d="M6 7v10"></path><path d="M18 7v10"></path><path d="M2 9v6"></path><path d="M22 9v6"></path><path d="M6 12h12"></path>',
    baby: '<circle cx="12" cy="9" r="5"></circle><path d="M9 14c-2 1-4 3-4 6"></path><path d="M15 14c2 1 4 3 4 6"></path><path d="M9 9h.01"></path><path d="M15 9h.01"></path>',
    "gamepad-2": '<path d="M6 12h4"></path><path d="M8 10v4"></path><path d="M15 13h.01"></path><path d="M18 11h.01"></path><path d="M7 7h10a5 5 0 0 1 4.8 3.6l1 4A3 3 0 0 1 17.5 17L15 15H9l-2.5 2A3 3 0 0 1 1.2 14.6l1-4A5 5 0 0 1 7 7Z"></path>',
    boxes: '<path d="M3 7 8 4l5 3-5 3-5-3Z"></path><path d="M13 7 18 4l5 3-5 3-5-3Z"></path><path d="M8 10v7l5 3 5-3v-7"></path><path d="M3 7v7l5 3"></path><path d="M23 7v7l-5 3"></path>'
  };
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.package}</svg>`;
}

function fallbackImage(img) {
  img.src = `https://dummyjson.com/image/640x640/e8edf3/111827?text=${encodeURIComponent(img.dataset.fallback || "LumaCart")}`;
}

function stars(rating) {
  return `<span class="stars" aria-label="${rating.toFixed(1)} out of 5">${icon("star")}${icon("star")}${icon("star")}${icon("star")}${icon("star")}</span><span>${rating.toFixed(1)}</span>`;
}

function price(product) {
  return `<span class="price">${formatMoney(product.salePrice || product.price)}</span>${
    product.salePrice ? `<span class="old-price">${formatMoney(product.price)}</span>` : ""
  }`;
}

function stockLabel(product) {
  if (product.stock <= 0) return `<span class="stock out">Sold out</span>`;
  if (product.stock < 12) return `<span class="stock low">Low stock</span>`;
  return `<span class="stock">In stock</span>`;
}

function productCard(product, dense = false) {
  const wished = state.wishlist.includes(product.id);
  const primaryTag = product.tags[0] || "New";
  return `
    <article class="product-card ${dense ? "dense" : ""}">
      <a class="product-image" href="#/product/${product.slug}" aria-label="${esc(product.name)}">
        <img src="${product.image}" data-fallback="${esc(product.subcategory)}" alt="${esc(product.name)}" loading="lazy" />
        <span class="badge">${esc(primaryTag)}</span>
        ${product.discountPercent ? `<span class="discount">-${product.discountPercent}%</span>` : ""}
      </a>
      <div class="product-body">
        <div class="meta-row"><span>${esc(product.brand)}</span>${stockLabel(product)}</div>
        <a class="product-title" href="#/product/${product.slug}">${esc(product.name)}</a>
        <div class="rating-row">${stars(product.rating)} <small>(${product.reviews})</small></div>
        <div class="price-row">${price(product)}</div>
        <div class="card-actions">
          <button class="btn primary small" data-action="add-cart" data-id="${product.id}">${icon("shopping-cart")} Add</button>
          <button class="icon-btn ${wished ? "active" : ""}" data-action="wishlist" data-id="${product.id}" aria-label="Save ${esc(product.name)} to wishlist">${icon("heart")}</button>
        </div>
      </div>
    </article>
  `;
}

function protectedHref(path, intent) {
  return isAuthenticated() ? `href="#${path}"` : `href="#${path}" data-action="protected-link" data-intent="${intent}"`;
}

function layout(content) {
  const cart = cartDetails();
  const query = esc(qs().get("q") || "");
  app.innerHTML = `
    <header class="site-header">
      <a href="#/" class="brand" aria-label="LumaCart home">
        <span class="brand-mark">LC</span>
        <span><strong>LumaCart</strong><small>Smart shopping, beautifully done.</small></span>
      </a>
      <form class="search-bar" data-action="global-search" role="search">
        ${icon("search")}
        <input name="q" type="search" placeholder="Search products, brands, and categories" value="${query}" />
        <button class="btn dark" type="submit">Search</button>
      </form>
      <nav class="header-actions" aria-label="Primary navigation">
        <a href="#/catalog">Shop</a>
        <a ${protectedHref("/wishlist", "wishlist")} class="nav-icon">${icon("heart")}<span>${state.wishlist.length}</span></a>
        <a ${protectedHref("/cart", "cart")} class="nav-icon">${icon("shopping-cart")}<span>${cart.count}</span></a>
        ${
          isAuthenticated()
            ? `<a href="#/account" class="account-chip">${icon("user")} ${esc(state.profile.name || "Account")}</a>`
            : `<button class="btn ghost" data-action="open-auth" data-mode="login">${icon("user")} Sign in</button>`
        }
      </nav>
    </header>
    <main>${content}</main>
    <footer class="footer">
      <div>
        <a href="#/" class="footer-brand"><span class="brand-mark">LC</span><strong>LumaCart</strong></a>
        <p>Premium ecommerce storefront for Ghanaian shoppers, with protected checkout, Paystack payments, and trackable orders.</p>
      </div>
      <div><strong>Shop</strong><a href="#/catalog?sort=popular">Best sellers</a><a href="#/catalog?discount=1">Deals</a><a href="#/catalog?sort=newest">New arrivals</a></div>
      <div><strong>Support</strong><a ${protectedHref("/account", "account")}>Account</a><a ${protectedHref("/tracking", "tracking")}>Order tracking</a><a href="#/catalog">Returns & delivery</a></div>
      <div><strong>Payments</strong><p>${icon("credit-card")} Paystack checkout in GHS. Production requires live keys on the server.</p><p>${icon("shield")} Private actions require sign-in.</p></div>
    </footer>
    <div class="toast-stack" id="toast-stack"></div>
    <div class="burst" id="burst">${icon("check")} Order confirmed</div>
    ${authModal()}
  `;
  wireImages();
}

function authModal() {
  if (!authOpen) return "";
  const loginMode = authMode === "login";
  return `
    <div class="modal-backdrop" data-action="close-auth">
      <section class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button class="icon-btn close" data-action="close-auth" aria-label="Close">${icon("x")}</button>
        <div class="auth-intro">
          <span class="auth-icon">${icon("lock")}</span>
          <p class="eyebrow">Secure account</p>
          <h2 id="auth-title">${loginMode ? "Sign in to continue" : "Create your LumaCart account"}</h2>
          <p>${loginMode ? "Use your account to save carts, wishlists, addresses, and order history." : "Register once, then continue the shopping action you started."}</p>
        </div>
        <div class="segmented">
          <button class="${loginMode ? "active" : ""}" data-action="switch-auth" data-mode="login">Sign in</button>
          <button class="${!loginMode ? "active" : ""}" data-action="switch-auth" data-mode="register">Register</button>
        </div>
        <form class="auth-form" data-action="auth" data-mode="${authMode}">
          ${!loginMode ? input("name", "Full name", "", "text", "Kwame Mensah") : ""}
          ${input("email", "Email address", "", "email", "you@example.com")}
          ${input("password", "Password", "", "password", "At least 8 characters")}
          ${!loginMode ? input("phone", "Phone number", "+233 ", "tel", "+233 24 000 0000") : ""}
          ${!loginMode ? input("address", "Delivery address", "", "text", "Street, area, city") : ""}
          ${!loginMode ? input("city", "City", "Accra") : ""}
          <button class="btn primary full">${loginMode ? "Sign in" : "Create account"}</button>
        </form>
      </section>
    </div>
  `;
}

function home() {
  const cats = getCategories();
  const heroProducts = [
    products.find((p) => p.category === "Phones & Tablets"),
    products.find((p) => p.category === "Gaming"),
    products.find((p) => p.category === "Supermarket")
  ].filter(Boolean);
  const trending = products.filter((p) => p.tags.includes("Trending")).slice(0, 8);
  const sellers = [...products].sort((a, b) => b.sold - a.sold).slice(0, 8);
  const deals = products.filter((p) => p.discountPercent > 18).slice(0, 8);
  layout(`
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${PRODUCT_COUNT_LABEL} products · Ghana cedi pricing · Paystack ready</p>
        <h1>Everyday shopping, built like a serious storefront.</h1>
        <p>Shop supermarket essentials, phones, beauty, home, appliances, electronics, computing, fashion, sports, baby products, and gaming in one focused catalog.</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/catalog">${icon("shopping-basket")} Start shopping</a>
          <a class="btn light" href="#/catalog?discount=1">${icon("wallet")} View deals</a>
        </div>
        <div class="trust-strip">
          <span>${icon("credit-card")} Paystack checkout</span>
          <span>${icon("truck")} Delivery estimates</span>
          <span>${icon("shield")} Protected account actions</span>
        </div>
      </div>
      <div class="hero-commerce">
        <div class="hero-products">
          ${heroProducts
            .map(
              (product) => `
            <a href="#/product/${product.slug}" class="hero-product">
              <img src="${product.image}" data-fallback="${esc(product.subcategory)}" alt="${esc(product.name)}" />
              <span>${esc(product.category)}</span>
              <strong>${esc(product.name)}</strong>
              <em>${formatMoney(product.salePrice || product.price)}</em>
            </a>`
            )
            .join("")}
        </div>
        <div class="hero-deal">
          <small>Limited offers</small>
          <strong>Up to 45% off selected items</strong>
          <a href="#/catalog?discount=1">Shop promotions</a>
        </div>
      </div>
    </section>
    <section class="section-head"><div><p class="eyebrow">Departments</p><h2>Shop by category</h2></div><a href="#/catalog">Browse all</a></section>
    <section class="category-grid">
      ${cats
        .map(
          (cat) => `
        <a class="category-card" style="--accent:${cat.accent}" href="#/catalog?category=${encodeURIComponent(cat.name)}">
          <span class="category-icon">${icon(cat.icon)}</span>
          <strong>${esc(cat.name)}</strong>
          <small>${esc(cat.summary)}</small>
          <em>${products.filter((p) => p.category === cat.name).length} products</em>
        </a>`
        )
        .join("")}
    </section>
    <section class="promo-grid">
      <a class="promo large" href="#/catalog?category=Computing"><span>${icon("laptop")} Work-ready</span><strong>Laptops, office gear, and home-office upgrades priced in GHS.</strong></a>
      <a class="promo" href="#/catalog?category=Supermarket"><span>${icon("shopping-basket")} Essentials</span><strong>Pantry and household basics with clear stock status.</strong></a>
      <a class="promo contrast" href="#/tracking"><span>${icon("package")} Tracking</span><strong>Follow paid orders from processing to delivery.</strong></a>
    </section>
    ${shelf("Trending now", trending)}
    ${shelf("Best sellers", sellers)}
    ${shelf("Current deals", deals)}
    <section class="assurance-band">
      <div>${icon("shield")}<strong>Protected actions</strong><span>Cart, wishlist, checkout, addresses, and tracking require sign-in.</span></div>
      <div>${icon("credit-card")}<strong>GHS Paystack flow</strong><span>Amounts are initialized and verified by the server.</span></div>
      <div>${icon("truck")}<strong>Delivery clarity</strong><span>Every product includes stock and delivery estimates.</span></div>
    </section>
    <section class="newsletter">
      <div><p class="eyebrow">Price drops</p><h2>Get curated deals without noise.</h2></div>
      <form data-action="newsletter"><input type="email" required placeholder="you@example.com" /><button class="btn dark">Subscribe</button></form>
    </section>
  `);
}

function shelf(title, list) {
  return `<section class="section-head"><div><p class="eyebrow">Curated</p><h2>${title}</h2></div><a href="#/catalog">See more</a></section><section class="product-grid">${list.map((p) => productCard(p, true)).join("")}</section>`;
}

function filteredProducts() {
  const params = qs();
  const query = (params.get("q") || "").toLowerCase();
  let list = products.filter((p) => {
    const matchesQuery = !query || [p.name, p.brand, p.category, p.subcategory, p.tags.join(" ")].join(" ").toLowerCase().includes(query);
    const category = !params.get("category") || p.category === params.get("category");
    const subcategory = !params.get("subcategory") || p.subcategory === params.get("subcategory");
    const brand = !params.get("brand") || p.brand === params.get("brand");
    const priceOk = !params.get("max") || (p.salePrice || p.price) <= Number(params.get("max"));
    const ratingOk = !params.get("rating") || p.rating >= Number(params.get("rating"));
    const stockOk = !params.get("stock") || p.stock > 0;
    const discountOk = !params.get("discount") || p.discountPercent > 0;
    return matchesQuery && category && subcategory && brand && priceOk && ratingOk && stockOk && discountOk;
  });
  const sort = params.get("sort") || "popular";
  const sorters = {
    popular: (a, b) => b.sold - a.sold,
    newest: (a, b) => b.createdAt - a.createdAt,
    price_asc: (a, b) => (a.salePrice || a.price) - (b.salePrice || b.price),
    price_desc: (a, b) => (b.salePrice || b.price) - (a.salePrice || a.price),
    rating: (a, b) => b.rating - a.rating,
    discount: (a, b) => b.discountPercent - a.discountPercent
  };
  return list.sort(sorters[sort] || sorters.popular);
}

function catalog() {
  const params = qs();
  const list = filteredProducts();
  const cats = getCategories();
  const currentPage = Math.max(1, Number(params.get("page") || 1));
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(currentPage, totalPages);
  const visible = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeCategory = params.get("category");
  const scopedProducts = products.filter((p) => !activeCategory || p.category === activeCategory);
  const subcats = [...new Set(scopedProducts.map((p) => p.subcategory))].sort();
  const brands = [...new Set(scopedProducts.map((p) => p.brand))].sort();
  layout(`
    <section class="catalog-hero">
      <div><p class="eyebrow">Catalog</p><h1>${list.length} products found</h1><p>Filter by department, brand, price, rating, stock, or discount. All prices display in Ghana cedis.</p></div>
      <div class="catalog-stats"><span>${icon("shopping-basket")} ${DEPARTMENT_COUNT} departments</span><span>${icon("package")} ${PRODUCT_COUNT_LABEL} products</span><span>${icon("wallet")} GHS pricing</span></div>
    </section>
    <nav class="category-tabs" aria-label="Catalog categories">
      <a class="${!activeCategory ? "active" : ""}" href="#/catalog">All</a>
      ${cats.map((cat) => `<a class="${activeCategory === cat.name ? "active" : ""}" href="#/catalog?category=${encodeURIComponent(cat.name)}">${icon(cat.icon)} ${esc(cat.name)}</a>`).join("")}
    </nav>
    <section class="catalog-layout">
      <aside class="filters">
        <div class="filter-head"><strong>${icon("filter")} Filters</strong><a href="#/catalog">Reset</a></div>
        ${selectFilter("category", "Category", cats.map((c) => c.name), activeCategory)}
        ${selectFilter("subcategory", "Subcategory", subcats, params.get("subcategory"))}
        ${selectFilter("brand", "Brand", brands, params.get("brand"))}
        ${selectFilter("max", "Max price", ["50", "100", "250", "500", "1000", "2500", "5000", "10000", "25000"], params.get("max"), (v) => formatMoney(Number(v)))}
        ${selectFilter("rating", "Minimum rating", ["4", "4.3", "4.6", "4.8"], params.get("rating"), (v) => `${v}+ stars`)}
        <label class="check"><input type="checkbox" data-filter="stock" ${params.get("stock") ? "checked" : ""}/> In stock only</label>
        <label class="check"><input type="checkbox" data-filter="discount" ${params.get("discount") ? "checked" : ""}/> Discounted items</label>
      </aside>
      <section class="catalog-main">
        <div class="catalog-toolbar">
          <div><strong>${visible.length ? `${(page - 1) * PAGE_SIZE + 1}-${(page - 1) * PAGE_SIZE + visible.length}` : "0"} of ${list.length}</strong><span>Use filters to narrow the full catalog.</span></div>
          <select data-filter="sort" aria-label="Sort products">
            ${[
              ["popular", "Popularity"],
              ["newest", "Newest"],
              ["price_asc", "Price low to high"],
              ["price_desc", "Price high to low"],
              ["rating", "Rating"],
              ["discount", "Discount"]
            ]
              .map(([value, label]) => `<option value="${value}" ${params.get("sort") === value ? "selected" : ""}>${label}</option>`)
              .join("")}
          </select>
        </div>
        ${visible.length ? `<div class="product-grid catalog-grid">${visible.map((p) => productCard(p)).join("")}</div>${pagination(page, totalPages)}` : emptyState("No products match those filters.", "Reset filters", "#/catalog", "filter")}
      </section>
    </section>
  `);
}

function selectFilter(name, label, options, active, formatter = (v) => v) {
  return `<label class="filter-control">${label}<select data-filter="${name}"><option value="">All</option>${options
    .map((value) => `<option value="${esc(value)}" ${active === value ? "selected" : ""}>${esc(formatter(value))}</option>`)
    .join("")}</select></label>`;
}

function pagination(page, totalPages) {
  if (totalPages <= 1) return "";
  const params = qs();
  const link = (target) => {
    params.set("page", String(target));
    return `#/catalog?${params.toString()}`;
  };
  return `<nav class="pagination" aria-label="Catalog pages">
    <a class="${page === 1 ? "disabled" : ""}" href="${page === 1 ? "#/catalog" : link(page - 1)}">Previous</a>
    <span>Page ${page} of ${totalPages}</span>
    <a class="${page === totalPages ? "disabled" : ""}" href="${page === totalPages ? "#/catalog" : link(page + 1)}">Next</a>
  </nav>`;
}

function productPage(slug) {
  const product = findProduct(slug);
  if (!product) return notFound();
  layout(`
    <section class="detail">
      <div class="gallery">
        <img class="main-image" src="${product.gallery[0]}" data-fallback="${esc(product.subcategory)}" alt="${esc(product.name)}" />
        <div class="thumb-row">${product.gallery.map((src) => `<button data-action="gallery" data-src="${esc(src)}"><img src="${src}" data-fallback="${esc(product.subcategory)}" alt="${esc(product.name)} thumbnail" /></button>`).join("")}</div>
      </div>
      <div class="detail-info">
        <p class="eyebrow">${esc(product.category)} / ${esc(product.subcategory)}</p>
        <h1>${esc(product.name)}</h1>
        <div class="rating-row">${stars(product.rating)} <small>${product.reviews} reviews</small></div>
        <div class="price-row large">${price(product)}${product.discountPercent ? `<span class="sale-pill">${product.discountPercent}% off</span>` : ""}</div>
        <p>${esc(product.description)}</p>
        <div class="delivery-box">
          <div>${icon("package")}<strong>${product.stock > 0 ? `${product.stock} units available` : "Currently sold out"}</strong><span>${stockLabel(product)}</span></div>
          <div>${icon("truck")}<strong>Delivery estimate</strong><span>${product.deliveryDays} day${product.deliveryDays === 1 ? "" : "s"} after payment confirmation.</span></div>
          <div>${icon("shield")}<strong>Secure purchase</strong><span>Sign in to add this item to cart, wishlist, or checkout.</span></div>
        </div>
        <div class="detail-actions">
          <button class="btn primary" data-action="add-cart" data-id="${product.id}">${icon("shopping-cart")} Add to cart</button>
          <button class="btn dark" data-action="buy-now" data-id="${product.id}">${icon("credit-card")} Buy now</button>
          <button class="btn ghost" data-action="wishlist" data-id="${product.id}">${icon("heart")} ${state.wishlist.includes(product.id) ? "Saved" : "Wishlist"}</button>
        </div>
        <p class="source-note">Image source: ${esc(product.imageSource)}.</p>
      </div>
    </section>
    ${shelf("Related products", relatedProducts(product))}
  `);
}

function cartPage() {
  if (!isAuthenticated()) return protectedPage("Sign in to view your cart", "Your cart is saved to your account so checkout, delivery details, and order tracking stay connected.", "cart", "shopping-cart");
  const cart = cartDetails();
  layout(`
    <section class="cart-layout">
      <div>
        <p class="eyebrow">Shopping cart</p><h1>Your cart</h1>
        ${cart.items.length ? cart.items.map(cartRow).join("") : emptyState("Your cart is empty.", "Browse catalog", "#/catalog", "shopping-cart")}
        <form class="promo-form" data-action="promo"><input name="code" placeholder="Promo code LUMA10" value="${esc(state.promoCode || "")}" /><button class="btn ghost">Apply promo</button>${cart.items.length ? `<button class="btn light" type="button" data-action="clear-cart">Clear cart</button>` : ""}</form>
        ${state.saved.length ? `<section class="saved-panel"><h2>Saved for later</h2>${state.saved.map((id) => savedRow(findProduct(id))).join("")}</section>` : ""}
      </div>
      ${summary(cart, cart.items.length ? `<button class="btn primary full" data-action="checkout-link">${icon("credit-card")} Checkout</button>` : "")}
    </section>
  `);
}

function cartRow(item) {
  return `
    <article class="line-item">
      <img src="${item.product.image}" data-fallback="${esc(item.product.subcategory)}" alt="${esc(item.product.name)}" />
      <div><strong>${esc(item.product.name)}</strong><span>${esc(item.product.category)} · ${esc(item.product.brand)}</span><div>${price(item.product)}</div></div>
      <input class="qty" type="number" min="1" max="${item.product.stock}" value="${item.quantity}" data-action="qty" data-id="${item.productId}" aria-label="Quantity for ${esc(item.product.name)}" />
      <div class="line-actions"><button data-action="save-later" data-id="${item.productId}">${icon("heart")} Save</button><button data-action="remove-cart" data-id="${item.productId}">${icon("trash")} Remove</button></div>
    </article>
  `;
}

function savedRow(product) {
  if (!product) return "";
  return `<article class="line-item compact"><img src="${product.image}" data-fallback="${esc(product.subcategory)}" alt="${esc(product.name)}" /><div><strong>${esc(product.name)}</strong><span>${price(product)}</span></div><button class="btn small" data-action="move-saved" data-id="${product.id}">${icon("shopping-cart")} Move to cart</button></article>`;
}

function summary(cart, cta = "") {
  return `<aside class="summary"><h2>Order summary</h2><p><span>Subtotal</span><strong>${formatMoney(cart.subtotal)}</strong></p><p><span>Product discounts</span><strong>-${formatMoney(cart.discount)}</strong></p><p><span>Promo ${state.promoCode || ""}</span><strong>-${formatMoney(cart.promoDiscount)}</strong></p><p><span>Delivery</span><strong>${cart.delivery ? formatMoney(cart.delivery) : "Free"}</strong></p><p><span>Estimated tax</span><strong>${formatMoney(cart.tax)}</strong></p><p class="total"><span>Total</span><strong>${formatMoney(cart.total)}</strong></p>${cta}</aside>`;
}

function wishlistPage() {
  if (!isAuthenticated()) return protectedPage("Sign in to view your wishlist", "Save favorite products, compare options, and move items into your cart when you are ready.", "wishlist", "heart");
  const list = state.wishlist.map(findProduct).filter(Boolean);
  layout(`<section class="page"><p class="eyebrow">Wishlist</p><h1>Saved favorites</h1>${list.length ? `<div class="product-grid">${list.map((p) => productCard(p)).join("")}</div>` : emptyState("Your wishlist is empty.", "Find favorites", "#/catalog", "heart")}</section>`);
}

function checkoutPage() {
  if (!isAuthenticated()) return protectedPage("Sign in to checkout", "Checkout is protected so orders, addresses, and Paystack references are tied to a real account.", "checkout", "lock");
  const cart = cartDetails();
  if (!cart.items.length) return layout(`<section class="page">${emptyState("Your cart is empty.", "Browse catalog", "#/catalog", "shopping-cart")}</section>`);
  const paymentCopy = {
    live: "Paystack is configured. Payment opens securely and the server verifies it before marking your order paid.",
    demo: "Demo payments are enabled for local development. Production requires live Paystack keys.",
    unconfigured: "Payments are not configured. Set Paystack keys before accepting checkout.",
    loading: "Checking payment configuration..."
  }[appConfig.paymentMode || "loading"];
  layout(`
    <section class="checkout-layout">
      <form class="checkout-form" data-action="checkout">
        <p class="eyebrow">Checkout</p><h1>Shipping and payment</h1>
        <div class="checkout-assurance">
          <span>${icon("shield")} Account-protected order</span>
          <span>${icon("credit-card")} Server-verified payment</span>
          <span>${icon("package")} Tracking after confirmation</span>
        </div>
        <h2>Contact details</h2>
        <div class="form-grid">
          ${input("name", "Full name", state.profile.name)}
          ${input("email", "Email", state.profile.email, "email")}
          ${input("phone", "Phone", state.profile.phone, "tel")}
          ${input("altPhone", "Alternate phone", state.profile.altPhone, "tel", "+233 55 000 0000", false)}
        </div>
        <h2>Delivery details</h2>
        <div class="form-grid">
          ${input("address", "Delivery address", state.profile.address)}
          ${input("city", "City", state.profile.city)}
          ${selectInput("region", "Region", ghanaRegions(), state.profile.region)}
          ${selectInput("country", "Country", ["Ghana"], state.profile.country)}
          ${input("digitalAddress", "GhanaPost GPS address", state.profile.digitalAddress, "text", "GA-123-4567", false)}
          ${selectInput(
            "deliveryMethod",
            "Delivery method",
            ["Standard doorstep delivery", "Express delivery", "Pickup from dispatch point"],
            state.profile.deliveryMethod
          )}
          ${selectInput("deliveryWindow", "Preferred delivery window", ["Weekday daytime", "Weekday evening", "Saturday daytime"], state.profile.deliveryWindow)}
          ${input("note", "Delivery note", "", "text", "Gate code, landmark, or preferred drop-off time", false)}
        </div>
        ${state.addresses.length ? `<div class="address-list"><strong>Saved addresses</strong>${state.addresses.map((entry) => `<button type="button" data-action="use-address" data-address="${esc(entry.address)}" data-city="${esc(entry.city)}" data-phone="${esc(entry.phone)}" data-alt-phone="${esc(entry.altPhone || "")}" data-region="${esc(entry.region || "")}" data-country="${esc(entry.country || "Ghana")}" data-digital-address="${esc(entry.digitalAddress || "")}">${icon("map-pin")} ${esc(entry.address)}, ${esc(entry.city || "Accra")}</button>`).join("")}</div>` : ""}
        <div class="pay-box"><strong>${icon("credit-card")} Paystack payment</strong><span>${paymentCopy}</span></div>
        <div class="checkout-note">
          <strong>${icon("shield")} What happens next</strong>
          <span>Your order is created on LumaCart first, payment is verified by the server, then tracking opens with your order ID, delivery address, ETA, and payment reference.</span>
        </div>
        <button class="btn primary full" ${cart.items.length && appConfig.paymentMode !== "unconfigured" ? "" : "disabled"}>Pay ${formatMoney(cart.total)}</button>
      </form>
      ${summary(cart)}
    </section>
  `);
}

function input(name, label, value = "", type = "text", placeholder = "", required = true) {
  return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required ? "required" : ""} /></label>`;
}

function selectInput(name, label, options, active = "", required = true) {
  return `<label>${label}<select name="${name}" ${required ? "required" : ""}>${options
    .map((value) => `<option value="${esc(value)}" ${active === value ? "selected" : ""}>${esc(value)}</option>`)
    .join("")}</select></label>`;
}

function ghanaRegions() {
  return [
    "Greater Accra",
    "Ashanti",
    "Central",
    "Eastern",
    "Western",
    "Western North",
    "Volta",
    "Oti",
    "Northern",
    "Savannah",
    "North East",
    "Upper East",
    "Upper West",
    "Bono",
    "Bono East",
    "Ahafo"
  ];
}

function confirmationPage() {
  if (!isAuthenticated()) return protectedPage("Sign in to view confirmation", "Order confirmation belongs to the account used at checkout.", "account", "lock");
  const order = state.orders.find((item) => item.id === lastOrderId) || state.orders[0];
  if (!order) return cartPage();
  layout(`<section class="confirmation"><div class="success-mark">${icon("check")}</div><p class="eyebrow">Order confirmed</p><h1>${esc(order.id)}</h1><p>Your payment status is <strong>${esc(order.paymentState)}</strong>. Estimated delivery: ${new Date(order.eta).toLocaleDateString()}.</p><a class="btn primary" href="#/tracking">${icon("package")} Track order</a></section>`);
}

function paymentReturnPage() {
  const reference = qs().get("reference");
  layout(`
    <section class="confirmation" data-payment-return="${esc(reference || "")}">
      <div class="loader"></div>
      <p class="eyebrow">Payment verification</p>
      <h1>Checking your Paystack payment</h1>
      <p>Do not close this page while LumaCart confirms the payment with the server.</p>
    </section>
  `);
  if (!reference) {
    window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message: "Payment reference is missing.", type: "error" } }));
    return;
  }
  if (verifyingReferences.has(reference)) return;
  verifyingReferences.add(reference);
  verifyPayment(reference)
    .then((body) => {
      lastOrderId = body.order.id;
      go("/confirmation");
    })
    .catch((error) => {
      window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message: error.message, type: "error" } }));
      go("/account");
    });
}

function accountPage() {
  if (!isAuthenticated()) return protectedPage("Sign in to manage your account", "Account details, saved addresses, wishlist, and order history are private.", "account", "user");
  const cart = cartDetails();
  layout(`
    <section class="account-grid">
      <aside class="profile-card"><p class="eyebrow">Account</p><h1>${esc(state.profile.name || "LumaCart shopper")}</h1><p>${esc(state.profile.email)}</p><p>${esc(state.profile.phone)}</p><p>${esc(state.profile.address || "No saved primary address yet.")}</p><div class="profile-actions"><a class="btn ghost" href="#/wishlist">${icon("heart")} Wishlist</a><button class="btn light" data-action="logout">${icon("log-out")} Sign out</button></div></aside>
      <div class="metric">${icon("package")}<strong>${state.orders.length}</strong><span>Orders</span></div>
      <div class="metric">${icon("heart")}<strong>${state.wishlist.length}</strong><span>Wishlist</span></div>
      <div class="metric">${icon("shopping-cart")}<strong>${cart.count}</strong><span>Cart items</span></div>
      <section class="orders-panel">
        <div class="panel-head"><h2>Order history</h2><a href="#/tracking">Track orders</a></div>
        ${state.orders.length ? state.orders.map(orderCard).join("") : emptyState("No orders yet.", "Start shopping", "#/catalog", "package")}
      </section>
      <section class="activity-panel">
        <h2>Saved addresses</h2>
        ${state.addresses.length ? state.addresses.map((entry) => `<p>${icon("map-pin")}<strong>${esc(entry.name || "Delivery address")}</strong><span>${esc(entry.address)}, ${esc(entry.city)}</span></p>`).join("") : "<p>No saved delivery addresses yet.</p>"}
      </section>
      <section class="activity-panel">
        <h2>Recent activity</h2>
        ${state.recent.map((entry) => `<p>${icon("clock")}<strong>${esc(entry.action)}</strong><span>${esc(findProduct(entry.productId)?.name || "Product")}</span></p>`).join("") || "<p>No recent account activity yet.</p>"}
      </section>
    </section>
  `);
}

function trackingPage() {
  if (!isAuthenticated()) return protectedPage("Sign in to track orders", "Tracking is linked to your order history and account email.", "tracking", "package");
  const selected = qs().get("order");
  const orders = selected ? state.orders.filter((order) => order.id === selected) : state.orders;
  layout(`
    <section class="page tracking-page">
      <p class="eyebrow">Tracking</p><h1>Order tracking</h1>
      ${orders.length ? orders.map(orderCard).join("") : emptyState("No orders are available for tracking.", "Browse products", "#/catalog", "package")}
    </section>
  `);
}

function orderCard(order) {
  const stages = ["pending", "paid", "processing", "shipped", "out for delivery", "delivered"];
  if (order.status === "cancelled") {
    return `<article class="order-card cancelled"><div><strong>${esc(order.id)}</strong><span>${order.items.length} items · ${formatMoney(order.total)}</span></div><p>Order cancelled. Payment: ${esc(order.paymentState)}.</p></article>`;
  }
  const index = Math.max(0, stages.indexOf(order.status));
  const address = [order.customer?.address, order.customer?.city, order.customer?.region, order.customer?.country].filter(Boolean).join(", ");
  const itemSummary = order.items
    .slice(0, 3)
    .map((item) => `${item.quantity} x ${item.name}`)
    .join(" · ");
  return `<article class="order-card">
    <div class="order-top">
      <div><strong>${esc(order.id)}</strong><span>${order.items.length} item${order.items.length === 1 ? "" : "s"} · ${formatMoney(order.total)}</span></div>
      <a class="btn small ghost" href="#/tracking?order=${encodeURIComponent(order.id)}">${icon("package")} Track</a>
    </div>
    <div class="tracking">${stages.map((stage, i) => `<span class="${i <= index ? "done" : ""}">${stage}</span>`).join("")}</div>
    <div class="order-details">
      <p>${icon("credit-card")}<strong>Payment</strong><span>${esc(order.paymentState)} · ${esc(order.paymentReference || "Reference pending")}</span></p>
      <p>${icon("truck")}<strong>Delivery</strong><span>${esc(order.customer?.deliveryMethod || "Standard doorstep delivery")} · ${esc(order.customer?.deliveryWindow || "Weekday daytime")}</span></p>
      <p>${icon("map-pin")}<strong>Ship to</strong><span>${esc(address || "Delivery address on file")}</span></p>
      <p>${icon("clock")}<strong>ETA</strong><span>${new Date(order.eta).toLocaleDateString()}</span></p>
    </div>
    <p class="order-items">${esc(itemSummary)}${order.items.length > 3 ? ` · +${order.items.length - 3} more` : ""}</p>
  </article>`;
}

function protectedPage(title, copy, intent, iconName) {
  layout(`<section class="protected-state"><span>${icon(iconName)}</span><p class="eyebrow">Sign-in required</p><h1>${esc(title)}</h1><p>${esc(copy)}</p><div><button class="btn primary" data-action="open-auth" data-intent="${esc(intent)}" data-mode="login">${icon("user")} Sign in</button><button class="btn ghost" data-action="open-auth" data-intent="${esc(intent)}" data-mode="register">Create account</button></div></section>`);
}

function emptyState(text, cta, href, iconName = "package") {
  return `<div class="empty"><span>${icon(iconName)}</span><strong>${esc(text)}</strong><a class="btn primary" href="${href}">${cta}</a></div>`;
}

function notFound() {
  layout(`<section class="page">${emptyState("That page was not found.", "Go home", "#/", "home")}</section>`);
}

function render() {
  const current = route();
  if (current === "/") home();
  else if (current === "/catalog") catalog();
  else if (current.startsWith("/product/")) productPage(current.replace("/product/", ""));
  else if (current === "/cart") cartPage();
  else if (current === "/wishlist") wishlistPage();
  else if (current === "/checkout") checkoutPage();
  else if (current === "/payment-return") paymentReturnPage();
  else if (current === "/confirmation") confirmationPage();
  else if (current === "/account") accountPage();
  else if (current === "/tracking") trackingPage();
  else notFound();
}

function setParam(name, value) {
  const params = qs();
  if (value) params.set(name, value);
  else params.delete(name);
  if (name !== "page") params.delete("page");
  go(`/catalog?${params.toString()}`);
}

function openAuth(intent = {}, mode = "login") {
  pendingIntent = intent;
  authMode = mode;
  authOpen = true;
  render();
}

function replayIntent(intent) {
  if (!intent?.action) return;
  if (intent.action === "add-cart") addToCart(intent.id, intent.quantity || 1);
  if (intent.action === "wishlist") toggleWishlist(intent.id);
  if (intent.action === "buy-now") {
    if (addToCart(intent.id, 1)) go("/checkout");
  }
  if (["cart", "wishlist", "checkout", "account", "tracking"].includes(intent.action)) go(`/${intent.action}`);
  if (intent.route) go(intent.route);
}

async function payWithPaystack(details) {
  const checkout = await initializeCheckout(details);
  if (checkout.payment.mode === "demo") {
    const verified = await verifyPayment(checkout.payment.reference, checkout.order.id);
    return verified.order;
  }
  if (checkout.payment.authorizationUrl) {
    window.location.href = checkout.payment.authorizationUrl;
    return checkout.order;
  }
  throw new Error("Payment could not be initialized.");
}

function wireImages() {
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => fallbackImage(img), { once: true });
  });
}

document.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  const id = target.dataset.id;
  if (action === "protected-link") {
    event.preventDefault();
    const href = target.getAttribute("href") || "";
    openAuth({ action: target.dataset.intent, route: href.replace("#", "") }, "login");
  }
  if (action === "open-auth") openAuth({ action: target.dataset.intent }, target.dataset.mode || "login");
  if (action === "close-auth") {
    if (target.classList.contains("modal-backdrop") && event.target !== target) return;
    authOpen = false;
    render();
  }
  if (action === "switch-auth") {
    authMode = target.dataset.mode;
    render();
  }
  if (action === "add-cart") addToCart(id);
  if (action === "wishlist") toggleWishlist(id);
  if (action === "remove-cart") removeFromCart(id);
  if (action === "save-later") saveForLater(id);
  if (action === "move-saved") moveSavedToCart(id);
  if (action === "clear-cart") clearCart();
  if (action === "checkout-link") {
    if (requireAuth({ action: "checkout" })) go("/checkout");
  }
  if (action === "buy-now") {
    if (!isAuthenticated()) openAuth({ action: "buy-now", id }, "login");
    else if (addToCart(id)) go("/checkout");
  }
  if (action === "gallery") {
    const main = document.querySelector(".main-image");
    if (main) main.src = target.dataset.src;
  }
  if (action === "use-address") {
    const form = target.closest("form");
    if (form) {
      form.elements.address.value = target.dataset.address || "";
      form.elements.city.value = target.dataset.city || "";
      form.elements.phone.value = target.dataset.phone || form.elements.phone.value;
      form.elements.altPhone.value = target.dataset.altPhone || form.elements.altPhone.value;
      form.elements.region.value = target.dataset.region || form.elements.region.value;
      form.elements.country.value = target.dataset.country || form.elements.country.value;
      form.elements.digitalAddress.value = target.dataset.digitalAddress || "";
    }
  }
  if (action === "logout") await logout();
});

document.addEventListener("change", (event) => {
  const filter = event.target.dataset.filter;
  if (filter) setParam(filter, event.target.type === "checkbox" ? (event.target.checked ? "1" : "") : event.target.value);
  if (event.target.dataset.action === "qty") updateQuantity(event.target.dataset.id, event.target.value);
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  const action = form.dataset.action;
  if (!action) return;
  event.preventDefault();
  if (action === "global-search") {
    const query = new FormData(form).get("q");
    go(`/catalog?${new URLSearchParams({ q: query }).toString()}`);
  }
  if (action === "auth") {
    const button = form.querySelector("button");
    button.disabled = true;
    button.textContent = authMode === "login" ? "Signing in..." : "Creating account...";
    try {
      const details = Object.fromEntries(new FormData(form));
      if (authMode === "login") await login(details);
      else await register(details);
    } catch (error) {
      window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message: error.message, type: "error" } }));
      button.disabled = false;
      button.textContent = authMode === "login" ? "Sign in" : "Create account";
    }
  }
  if (action === "newsletter") {
    try {
      const email = new FormData(form).get("email");
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      if (!response.ok) throw new Error((await response.json()).error || "Newsletter signup failed.");
      window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message: "Newsletter signup saved.", type: "success" } }));
      form.reset();
    } catch (error) {
      window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message: error.message, type: "error" } }));
    }
  }
  if (action === "promo") applyPromo(new FormData(form).get("code"));
  if (action === "checkout") {
    const button = form.querySelector("button");
    button.disabled = true;
    button.textContent = "Opening payment...";
    try {
      const details = Object.fromEntries(new FormData(form));
      const order = await payWithPaystack(details);
      lastOrderId = order.id;
      if (appConfig.paymentMode === "demo") go("/confirmation");
    } catch (error) {
      const detail = Array.isArray(error.details) ? ` ${error.details.join(" ")}` : "";
      window.dispatchEvent(new CustomEvent("lumacart:toast", { detail: { message: `${error.message}${detail}`, type: "error" } }));
      button.disabled = false;
      button.textContent = "Try payment again";
    }
  }
});

window.addEventListener("hashchange", render);
window.addEventListener("lumacart:auth-required", (event) => openAuth(event.detail || {}, "login"));
window.addEventListener("lumacart:auth-success", () => {
  authOpen = false;
  const intent = pendingIntent;
  pendingIntent = null;
  replayIntent(intent);
});
window.addEventListener("lumacart:toast", (event) => {
  const stack = document.querySelector("#toast-stack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = `toast ${event.detail.type}`;
  toast.textContent = event.detail.message;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
});
window.addEventListener("lumacart:success-burst", () => {
  const burst = document.querySelector("#burst");
  if (!burst) return;
  burst.classList.add("show");
  setTimeout(() => burst.classList.remove("show"), 1600);
});

async function boot() {
  try {
    const response = await fetch("/api/config");
    if (response.ok) appConfig = await response.json();
  } catch {
    appConfig = { paymentMode: "unconfigured", paystackPublicKey: "" };
  }
  await refreshSession();
  await syncOrders();
  render();
}

subscribe(render);
app.innerHTML = `<main class="boot-screen"><div class="loader"></div><p>Loading LumaCart...</p></main>`;
boot();

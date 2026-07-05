import { sourceProducts } from "./productSources.js";

export const DEFAULT_PRODUCT_COUNT = 2540;

export const currency = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0
});

export function formatMoney(value) {
  return currency.format(Math.round(Number(value || 0))).replace("GH₵", "GH₵ ");
}

const categoryBlueprints = [
  {
    name: "Supermarket",
    icon: "shopping-basket",
    accent: "#0f766e",
    summary: "Groceries, beverages, pantry staples, and home essentials.",
    subcategories: ["Snacks", "Beverages", "Household Essentials", "Packaged Food", "Fresh Food"],
    sourceCategories: ["groceries"],
    min: 8,
    max: 380
  },
  {
    name: "Phones & Tablets",
    icon: "smartphone",
    accent: "#0f4c81",
    summary: "Smartphones, tablets, chargers, cases, and mobile accessories.",
    subcategories: ["Smartphones", "Tablets", "Chargers", "Cases", "Power & Cables"],
    sourceCategories: ["smartphones", "tablets", "mobile-accessories"],
    exclude: ["airpods", "earphones", "echo", "homepod", "camera", "watch", "selfie", "beats", "monopod"],
    min: 45,
    max: 17500
  },
  {
    name: "Health & Beauty",
    icon: "sparkles",
    accent: "#a43f69",
    summary: "Skincare, fragrance, cosmetics, grooming, and wellness care.",
    subcategories: ["Skincare", "Hair Care", "Grooming", "Fragrance", "Makeup"],
    sourceCategories: ["beauty", "fragrances", "skin-care"],
    min: 12,
    max: 850
  },
  {
    name: "Home & Office",
    icon: "armchair",
    accent: "#475569",
    summary: "Furniture, lighting, desks, chairs, organizers, and workspace essentials.",
    subcategories: ["Desks & Tables", "Chairs", "Lighting", "Storage", "Decor"],
    sourceCategories: ["furniture", "home-decoration"],
    include: ["chair", "table", "lamp", "frame", "plant", "decoration", "showpiece"],
    min: 80,
    max: 7800
  },
  {
    name: "Appliances",
    icon: "plug",
    accent: "#b45309",
    summary: "Kitchen machines, cookware, home appliances, fans, irons, and microwaves.",
    subcategories: ["Blenders", "Microwaves", "Cookware", "Kitchen Tools", "Home Appliances"],
    sourceCategories: ["kitchen-accessories"],
    min: 35,
    max: 9800
  },
  {
    name: "Electronics",
    icon: "speaker",
    accent: "#155e75",
    summary: "Audio, speakers, smart devices, cameras, and everyday electronics.",
    subcategories: ["Audio", "Speakers", "Cameras", "Smart Devices", "Accessories"],
    sourceCategories: ["mobile-accessories"],
    include: ["airpods", "earphones", "echo", "homepod", "camera", "watch", "lamp", "selfie", "beats"],
    min: 120,
    max: 15000
  },
  {
    name: "Computing",
    icon: "laptop",
    accent: "#1d4ed8",
    summary: "Laptops, monitors, keyboards, mice, storage, and computing gear.",
    subcategories: ["Laptops", "Monitors", "Keyboards", "Mice", "Storage"],
    sourceCategories: ["laptops"],
    min: 450,
    max: 26000
  },
  {
    name: "Fashion",
    icon: "shirt",
    accent: "#7c3aed",
    summary: "Clothing, shoes, bags, watches, sunglasses, and jewellery.",
    subcategories: ["Clothing", "Shoes", "Bags", "Watches", "Accessories"],
    sourceCategories: [
      "mens-shirts",
      "mens-shoes",
      "mens-watches",
      "sunglasses",
      "tops",
      "womens-bags",
      "womens-dresses",
      "womens-jewellery",
      "womens-shoes",
      "womens-watches"
    ],
    min: 25,
    max: 4500
  },
  {
    name: "Sporting Goods",
    icon: "dumbbell",
    accent: "#15803d",
    summary: "Fitness gear, balls, gloves, racquets, training tools, and recovery items.",
    subcategories: ["Fitness", "Balls", "Racquets", "Gloves", "Training Gear"],
    sourceCategories: ["sports-accessories"],
    min: 15,
    max: 2500
  },
  {
    name: "Baby Products",
    icon: "baby",
    accent: "#be185d",
    summary: "Strollers, diapers, feeding gear, nursery essentials, and safety items.",
    subcategories: ["Strollers", "Diapers", "Feeding", "Nursery", "Safety"],
    sourceCategories: [],
    min: 18,
    max: 3500
  },
  {
    name: "Gaming",
    icon: "gamepad-2",
    accent: "#4338ca",
    summary: "Consoles, controllers, headsets, chairs, and gaming accessories.",
    subcategories: ["Consoles", "Controllers", "Headsets", "Gaming Chairs", "PC Gaming"],
    sourceCategories: [],
    min: 120,
    max: 9000
  },
  {
    name: "Other categories",
    icon: "boxes",
    accent: "#64748b",
    summary: "Automotive, motorcycle, pet, travel, and lifestyle products.",
    subcategories: ["Automotive", "Motorcycle", "Pet Supplies", "Travel", "Lifestyle"],
    sourceCategories: ["vehicle", "motorcycle", "groceries"],
    include: ["car", "touring", "charger", "dodge", "motorcycle", "scooter", "cat food", "dog food"],
    min: 35,
    max: 3500
  }
];

const supplementalSources = [
  {
    title: "Compact Baby Stroller",
    category: "baby-products",
    targetCategory: "Baby Products",
    brand: "LittleNest",
    price: 219.99,
    discountPercentage: 9,
    rating: 4.6,
    stock: 32,
    tags: ["stroller", "baby"],
    thumbnail:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Children-sitting-in-the-new-type-of-stroller-142340819115.jpg/500px-Children-sitting-in-the-new-type-of-stroller-142340819115.jpg",
    images: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Children-sitting-in-the-new-type-of-stroller-142340819115.jpg/500px-Children-sitting-in-the-new-type-of-stroller-142340819115.jpg"
    ],
    description: "A practical stroller option for daily errands, nursery runs, and compact family travel.",
    license: "Wikimedia Commons, public domain"
  },
  {
    title: "Anti-Colic Baby Bottle Set",
    category: "baby-products",
    targetCategory: "Baby Products",
    brand: "Gerber",
    price: 24.99,
    discountPercentage: 6,
    rating: 4.4,
    stock: 78,
    tags: ["feeding", "bottles"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Gerber_baby_bottles.jpg/500px-Gerber_baby_bottles.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Gerber_baby_bottles.jpg/500px-Gerber_baby_bottles.jpg"],
    description: "Feeding bottles designed for a clean grip, clear measurement marks, and easy daily washing.",
    license: "Wikimedia Commons, CC BY 2.0"
  },
  {
    title: "Baby Diaper Value Pack",
    category: "baby-products",
    targetCategory: "Baby Products",
    brand: "TenderCare",
    price: 36.99,
    discountPercentage: 12,
    rating: 4.5,
    stock: 96,
    tags: ["diapers", "nursery"],
    thumbnail:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Diapers_%285137580773%29.jpg/500px-Diapers_%285137580773%29.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Diapers_%285137580773%29.jpg/500px-Diapers_%285137580773%29.jpg"],
    description: "Soft disposable diapers with a comfortable fit for everyday nursery routines.",
    license: "Wikimedia Commons, CC BY 2.0"
  },
  {
    title: "Wooden Baby High Chair",
    category: "baby-products",
    targetCategory: "Baby Products",
    brand: "LittleNest",
    price: 84.99,
    discountPercentage: 0,
    rating: 4.2,
    stock: 22,
    tags: ["feeding", "chair"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/9/9a/High_chair.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/9/9a/High_chair.jpg"],
    description: "A sturdy feeding chair with a compact profile for home dining spaces.",
    license: "Wikimedia Commons, CC BY-SA 3.0"
  },
  {
    title: "Digital Baby Monitor",
    category: "baby-products",
    targetCategory: "Baby Products",
    brand: "Nanit",
    price: 69.99,
    discountPercentage: 10,
    rating: 4.7,
    stock: 41,
    tags: ["safety", "monitor"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Digital_wireless_baby_monitor.jpg/500px-Digital_wireless_baby_monitor.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Digital_wireless_baby_monitor.jpg/500px-Digital_wireless_baby_monitor.jpg"],
    description: "A wireless nursery monitor for clearer check-ins during naps and night routines.",
    license: "Wikimedia Commons, public domain"
  },
  {
    title: "Convertible Baby Cot",
    category: "baby-products",
    targetCategory: "Baby Products",
    brand: "DreamNest",
    price: 139.99,
    discountPercentage: 5,
    rating: 4.3,
    stock: 18,
    tags: ["nursery", "cot"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Baby_bed_2010.jpg/500px-Baby_bed_2010.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Baby_bed_2010.jpg/500px-Baby_bed_2010.jpg"],
    description: "A clean-lined baby cot for nursery setup, nap time, and early toddler use.",
    license: "Wikimedia Commons, CC BY-SA 3.0"
  },
  {
    title: "PlayStation 5 Console Bundle",
    category: "gaming",
    targetCategory: "Gaming",
    brand: "Sony",
    price: 549.99,
    discountPercentage: 7,
    rating: 4.8,
    stock: 19,
    tags: ["console", "playstation"],
    thumbnail:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/PlayStation_5_and_DualSense_with_transparent_background.png/500px-PlayStation_5_and_DualSense_with_transparent_background.png",
    images: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/PlayStation_5_and_DualSense_with_transparent_background.png/500px-PlayStation_5_and_DualSense_with_transparent_background.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/PlayStation_5_and_DualSense.jpg/500px-PlayStation_5_and_DualSense.jpg"
    ],
    description: "A console bundle for premium living-room gaming and next-generation titles.",
    license: "Wikimedia Commons, CC BY-SA 4.0"
  },
  {
    title: "Xbox Wireless Controller",
    category: "gaming",
    targetCategory: "Gaming",
    brand: "Microsoft",
    price: 64.99,
    discountPercentage: 0,
    rating: 4.5,
    stock: 54,
    tags: ["controller", "xbox"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Xbox-360-Controller-Black.jpg/500px-Xbox-360-Controller-Black.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Xbox-360-Controller-Black.jpg/500px-Xbox-360-Controller-Black.jpg"],
    description: "A comfortable game controller for console play, PC gaming, and multiplayer sessions.",
    license: "Wikimedia Commons, public domain"
  },
  {
    title: "Nintendo Switch Console",
    category: "gaming",
    targetCategory: "Gaming",
    brand: "Nintendo",
    price: 329.99,
    discountPercentage: 4,
    rating: 4.7,
    stock: 26,
    tags: ["console", "portable"],
    thumbnail:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Nintendo-Switch-Console-Docked-wJoyConRB.jpg/500px-Nintendo-Switch-Console-Docked-wJoyConRB.jpg",
    images: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Nintendo-Switch-Console-Docked-wJoyConRB.jpg/500px-Nintendo-Switch-Console-Docked-wJoyConRB.jpg"
    ],
    description: "A hybrid console for handheld play, docked sessions, and family gaming.",
    license: "Wikimedia Commons, public domain"
  },
  {
    title: "RGB Gaming Headset",
    category: "gaming",
    targetCategory: "Gaming",
    brand: "HyperX",
    price: 79.99,
    discountPercentage: 11,
    rating: 4.4,
    stock: 62,
    tags: ["headset", "audio"],
    thumbnail:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/RGB_gaming_headset_on_desk_with_ambient_lighting.jpg/500px-RGB_gaming_headset_on_desk_with_ambient_lighting.jpg",
    images: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/RGB_gaming_headset_on_desk_with_ambient_lighting.jpg/500px-RGB_gaming_headset_on_desk_with_ambient_lighting.jpg"
    ],
    description: "A padded gaming headset for clearer team chat, streaming, and late-night sessions.",
    license: "Wikimedia Commons, CC0"
  },
  {
    title: "Ergonomic Gaming Chair",
    category: "gaming",
    targetCategory: "Gaming",
    brand: "Aorus",
    price: 189.99,
    discountPercentage: 13,
    rating: 4.2,
    stock: 15,
    tags: ["chair", "setup"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Gaming_chair.jpg/500px-Gaming_chair.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Gaming_chair.jpg/500px-Gaming_chair.jpg"],
    description: "A supportive gaming chair for long sessions, desk setups, and streaming spaces.",
    license: "Wikimedia Commons, CC BY-SA 4.0"
  },
  {
    title: "RGB Gaming PC Setup",
    category: "gaming",
    targetCategory: "Gaming",
    brand: "Astaroth",
    price: 899.99,
    discountPercentage: 6,
    rating: 4.6,
    stock: 8,
    tags: ["pc", "setup"],
    thumbnail:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg/500px-Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg",
    images: [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg/500px-Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg"
    ],
    description: "A performance-focused PC gaming setup with RGB lighting and a full desktop footprint.",
    license: "Wikimedia Commons, CC BY-SA 2.0"
  },
  {
    title: "27 Inch Office Monitor",
    category: "computing",
    targetCategory: "Computing",
    brand: "Dell",
    price: 189.99,
    discountPercentage: 9,
    rating: 4.5,
    stock: 38,
    tags: ["monitor", "display", "office"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Computer_monitor.jpg/500px-Computer_monitor.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Computer_monitor.jpg/500px-Computer_monitor.jpg"],
    description: "A clear desktop monitor for workstations, study desks, and everyday computing.",
    license: "Wikimedia Commons"
  },
  {
    title: "Full Size Office Keyboard",
    category: "computing",
    targetCategory: "Computing",
    brand: "Keychron",
    price: 54.99,
    discountPercentage: 7,
    rating: 4.3,
    stock: 64,
    tags: ["keyboard", "office", "accessory"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Computer_keyboard.jpg/500px-Computer_keyboard.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Computer_keyboard.jpg/500px-Computer_keyboard.jpg"],
    description: "A full-size keyboard for office desks, home workstations, and everyday typing.",
    license: "Wikimedia Commons"
  },
  {
    title: "Wired Optical Mouse",
    category: "computing",
    targetCategory: "Computing",
    brand: "Logitech",
    price: 18.99,
    discountPercentage: 4,
    rating: 4.2,
    stock: 92,
    tags: ["mouse", "accessory", "office"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Scroll_switch_mouse.jpg/500px-Scroll_switch_mouse.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Scroll_switch_mouse.jpg/500px-Scroll_switch_mouse.jpg"],
    description: "A reliable wired mouse for checkout counters, office desks, and home computing.",
    license: "Wikimedia Commons, GFDL / CC BY-SA 3.0"
  },
  {
    title: "External Hard Disk Storage",
    category: "computing",
    targetCategory: "Computing",
    brand: "Seagate",
    price: 74.99,
    discountPercentage: 10,
    rating: 4.4,
    stock: 43,
    tags: ["storage", "hard disk", "backup"],
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Hard_disk.jpg/500px-Hard_disk.jpg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Hard_disk.jpg/500px-Hard_disk.jpg"],
    description: "External storage for backups, media libraries, documents, and business files.",
    license: "Wikimedia Commons"
  }
];

const tagPool = ["New", "Sale", "Top Rated", "Trending", "Fast Delivery", "Best Seller", "Limited"];
const productSuffixes = [
  "Standard",
  "Value Pack",
  "Premium",
  "Compact",
  "Family Pack",
  "Pro",
  "Plus",
  "Everyday",
  "Twin Pack",
  "Ghana Edition",
  "Matte Finish",
  "Retail Pack",
  "Essentials Kit",
  "Smart Bundle",
  "Daily Deal",
  "Home Delivery Pack",
  "Professional",
  "Signature",
  "Eco Pack",
  "Office Pack",
  "Weekend Bundle",
  "Gift Ready",
  "Large Size",
  "Travel Size",
  "Durable",
  "Quick Ship",
  "Warranty Pack",
  "Starter Pack",
  "Complete Set",
  "Executive",
  "Classic",
  "Modern",
  "Family Choice",
  "Market Fresh",
  "Warehouse Deal"
];

const merchandisingModifiers = {
  Supermarket: [
    "Weekly Shop",
    "Pantry Stock",
    "Family Refill",
    "Fresh Basket",
    "Bulk Buy",
    "Breakfast Ready",
    "Kitchen Staple",
    "Household Care"
  ],
  "Phones & Tablets": [
    "Dual SIM",
    "Long Battery",
    "Fast Charge",
    "Protective Kit",
    "Creator Ready",
    "Student Choice",
    "Business Ready",
    "Travel Ready"
  ],
  "Health & Beauty": [
    "Daily Routine",
    "Salon Finish",
    "Sensitive Care",
    "Glow Kit",
    "Grooming Set",
    "Hydration Care",
    "Travel Pouch",
    "Self Care"
  ],
  "Home & Office": [
    "Workspace Ready",
    "Apartment Fit",
    "Storage Saver",
    "Comfort Build",
    "Modern Home",
    "Reception Ready",
    "Study Room",
    "Rental Friendly"
  ],
  Appliances: [
    "Kitchen Ready",
    "Energy Smart",
    "Family Cooking",
    "Quick Prep",
    "Easy Clean",
    "Compact Home",
    "Heavy Duty",
    "Daily Utility"
  ],
  Electronics: [
    "Clear Sound",
    "Smart Home",
    "Portable Power",
    "Studio Ready",
    "Streaming Kit",
    "Wireless Setup",
    "Outdoor Ready",
    "Rechargeable"
  ],
  Computing: [
    "Productivity Ready",
    "Hybrid Work",
    "Creator Desk",
    "Student Bundle",
    "Business Class",
    "Backup Ready",
    "Fast Setup",
    "Presentation Ready"
  ],
  Fashion: [
    "Everyday Fit",
    "Weekend Wear",
    "Office Style",
    "Occasion Ready",
    "Comfort Fit",
    "Classic Look",
    "Travel Wardrobe",
    "Gift Pick"
  ],
  "Sporting Goods": [
    "Training Ready",
    "Match Day",
    "Home Fitness",
    "Recovery Kit",
    "Outdoor Practice",
    "Coach Pick",
    "Durable Grip",
    "Starter Gear"
  ],
  "Baby Products": [
    "Nursery Ready",
    "New Parent",
    "Feeding Time",
    "Travel Friendly",
    "Soft Care",
    "Safety First",
    "Daily Change",
    "Sleep Support"
  ],
  Gaming: [
    "Tournament Ready",
    "Living Room",
    "Streaming Setup",
    "Co-op Night",
    "Performance Kit",
    "Console Ready",
    "Desk Setup",
    "Gift Bundle"
  ],
  "Other categories": [
    "Road Ready",
    "Travel Kit",
    "Pet Care",
    "Garage Pick",
    "Weekend Utility",
    "Outdoor Use",
    "Lifestyle Pack",
    "Maintenance Ready"
  ]
};

const seeded = (value) => {
  const x = Math.sin(value * 999.77) * 10000;
  return x - Math.floor(x);
};

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const titleIncludes = (product, terms = []) => {
  if (!terms.length) return true;
  const haystack = `${product.title} ${product.brand} ${(product.tags || []).join(" ")}`.toLowerCase();
  return terms.some((term) => haystack.includes(term));
};

const sourcePoolFor = (category) => {
  const sourceItems = sourceProducts
    .filter((product) => category.sourceCategories.includes(product.category))
    .filter((product) => titleIncludes(product, category.include))
    .filter((product) => (category.exclude ? !titleIncludes(product, category.exclude) : true));
  const supplements = supplementalSources.filter((product) => product.targetCategory === category.name);
  const pool = [...sourceItems, ...supplements];
  return pool.length ? pool : sourceProducts.filter((product) => category.sourceCategories.includes(product.category));
};

const subcategoryRules = [
  [/coffee|juice|soft drinks|water|milk/i, "Beverages"],
  [/rice|oil|honey|eggs|meat|fish|beef|chicken|potato|pepper|onion|kiwi|lemon|apple|strawberry|mulberry|cucumber/i, "Packaged Food"],
  [/tissue|cat food|dog food/i, "Household Essentials"],
  [/case/i, "Cases"],
  [/ipad|tablet|galaxy tab/i, "Tablets"],
  [/charger|magsafe|airpower|battery|cable/i, "Chargers"],
  [/iphone|oppo|realme|samsung galaxy s|vivo/i, "Smartphones"],
  [/cream|soap|wash|vaseline|olay|skin/i, "Skincare"],
  [/mascara|lipstick|polish|powder|palette/i, "Makeup"],
  [/cologne|eau|fragrance|bloom|dior|chanel|gucci|calvin/i, "Fragrance"],
  [/lamp/i, "Lighting"],
  [/desk|table/i, "Desks & Tables"],
  [/shelf|organizer|cabinet|storage/i, "Storage"],
  [/chair|sofa/i, "Chairs"],
  [/monitor|display/i, "Monitors"],
  [/keyboard/i, "Keyboards"],
  [/mouse/i, "Mice"],
  [/hard disk|hard drive|ssd|storage|backup/i, "Storage"],
  [/plant|frame|decoration|showpiece/i, "Decor"],
  [/blender/i, "Blenders"],
  [/microwave/i, "Microwaves"],
  [/pan|pot|wok|stove/i, "Cookware"],
  [/airpods|earphones|beats/i, "Audio"],
  [/echo|homepod/i, "Speakers"],
  [/watch/i, "Smart Devices"],
  [/camera|selfie/i, "Cameras"],
  [/macbook|zenbook|matebook|xps|yoga|laptop/i, "Laptops"],
  [/shirt|dress|frock|gown|top|suit/i, "Clothing"],
  [/shoe|sneaker|slipper|heel|cleat/i, "Shoes"],
  [/bag|backpack|handbag/i, "Bags"],
  [/watch|rolex|longines|iwc/i, "Watches"],
  [/glove|helmet/i, "Gloves"],
  [/racket|bat|cricket|iron golf/i, "Racquets"],
  [/football|basketball|volleyball|baseball|ball/i, "Balls"],
  [/stroller/i, "Strollers"],
  [/diaper/i, "Diapers"],
  [/bottle|feeding/i, "Feeding"],
  [/monitor|safety/i, "Safety"],
  [/cot|crib|bed/i, "Nursery"],
  [/playstation|nintendo|console/i, "Consoles"],
  [/controller|xbox/i, "Controllers"],
  [/headset/i, "Headsets"],
  [/gaming chair/i, "Gaming Chairs"],
  [/gaming pc|pc setup/i, "PC Gaming"],
  [/motorcycle|scooter|sportbike|motogp/i, "Motorcycle"],
  [/touring|charger|dodge|durango|vehicle|hornet/i, "Automotive"],
  [/cat food|dog food/i, "Pet Supplies"]
];

function resolveSubcategory(category, source, productNumber) {
  const text = `${source.title} ${source.brand} ${source.category} ${(source.tags || []).join(" ")}`;
  const match = subcategoryRules.find(([regex, subcategory]) => regex.test(text) && category.subcategories.includes(subcategory));
  return match ? match[1] : category.subcategories[productNumber % category.subcategories.length];
}

function resolveBrand(source, category, productNumber) {
  if (source.brand) return source.brand;
  const title = `${source.title} ${(source.tags || []).join(" ")}`.toLowerCase();
  if (category.name === "Supermarket") {
    if (/coffee/.test(title)) return "Nescafe";
    if (/juice|fruit|apple|kiwi|lemon|strawberry|mulberry/.test(title)) return "Blue Skies";
    if (/milk|ice cream/.test(title)) return "FanMilk";
    if (/water/.test(title)) return "Voltic";
    if (/soft drinks/.test(title)) return "Rush";
    if (/cat food|dog food/.test(title)) return "PetChoice";
    if (/tissue/.test(title)) return "Royal Tissue";
    if (/beef|chicken|fish|eggs|rice|oil|potato|pepper|onion|cucumber|honey/.test(title)) return "MarketFresh";
  }
  const categoryBrands = {
    Supermarket: ["Blue Skies", "Nescafe", "FanMilk", "Unilever", "Royal Aroma"],
    "Home & Office": ["IKEA", "WorkPro", "HomeLine", "FlexDesk", "Luma Living"],
    Appliances: ["Binatone", "Hisense", "Philips", "Midea", "Kenwood"],
    Electronics: ["JBL", "Sony", "Samsung", "Anker", "Oraimo"],
    Computing: ["HP", "Dell", "Lenovo", "Asus", "Apple"],
    "Baby Products": ["LittleNest", "TenderCare", "DreamNest", "Nanit", "Gerber"],
    Gaming: ["Sony", "Microsoft", "Nintendo", "HyperX", "Aorus"]
  };
  const brands = categoryBrands[category.name] || ["LumaCart"];
  return brands[productNumber % brands.length];
}

function priceFor(category, source, productNumber) {
  const low = category.min;
  const high = category.max;
  const sourceBase = Number(source.price || 20) * 13.8;
  const varied = sourceBase * (0.82 + seeded(productNumber + 15) * 0.58);
  const normalized = Math.max(low, Math.min(high, varied));
  const rounded = normalized > 1000 ? Math.round(normalized / 50) * 50 : Math.round(normalized / 5) * 5;
  return Math.max(low, rounded);
}

function variantFor(category, subcategory, productNumber, index) {
  const pool = merchandisingModifiers[category.name] || ["Retail Ready", "Everyday Choice", "Fast Delivery", "Customer Pick"];
  const base = pool[(productNumber + index) % pool.length];
  return base.toLowerCase().includes(subcategory.toLowerCase()) ? base : `${base} ${subcategory}`;
}

function buildDescription(source, category, subcategory, modifier = "") {
  const base = source.description || "A reliable retail-ready product selected for everyday shopping.";
  return `${base} Curated for ${category.name.toLowerCase()} shoppers who want dependable ${modifier.toLowerCase()} options, clear stock visibility, consistent Ghana cedi pricing, and trackable delivery after checkout.`;
}

function highQualityImage(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  if (value.includes("cdn.dummyjson.com/product-images/")) {
    return value.replace(/\/thumbnail\.webp$/i, "/1.webp");
  }
  if (value.includes("upload.wikimedia.org") && value.includes("/thumb/")) {
    return value.replace(/\/\d+px-([^/]+)$/i, "/1000px-$1");
  }
  return value;
}

function imageSet(source) {
  const images = [...(source.images || []), source.thumbnail].filter(Boolean).map(highQualityImage);
  return images.length ? [...new Set(images)] : ["https://cdn.dummyjson.com/product-images/groceries/water/1.webp"];
}

export function getCategories() {
  return categoryBlueprints;
}

export function generateProducts(count = DEFAULT_PRODUCT_COUNT) {
  const perCategory = Math.ceil(count / categoryBlueprints.length);
  const built = [];
  for (const category of categoryBlueprints) {
    const pool = sourcePoolFor(category);
    const offset = Math.floor(seeded(category.name.length * 17) * pool.length) % pool.length;
    for (let index = 0; index < perCategory && built.length < count; index += 1) {
      const productNumber = built.length + 1;
      const source = pool[(index + offset) % pool.length];
      const suffix = productSuffixes[(index + productNumber) % productSuffixes.length];
      const subcategory = resolveSubcategory(category, source, productNumber);
      const brand = resolveBrand(source, category, productNumber);
      const basePrice = priceFor(category, source, productNumber);
      const discountPercent =
        Number(source.discountPercentage || 0) > 3 && seeded(productNumber + 21) > 0.28
          ? Math.min(45, Math.max(6, Math.round(source.discountPercentage)))
          : seeded(productNumber + 27) > 0.82
            ? Math.round(8 + seeded(productNumber + 31) * 20)
            : 0;
      const salePrice = discountPercent ? Math.max(1, Math.round((basePrice * (100 - discountPercent)) / 100 / 5) * 5) : null;
      const rating = Math.min(5, Math.max(3.7, Math.round(((source.rating || 4.2) + seeded(productNumber + 37) * 0.7) * 10) / 10));
      const reviews = Math.round(24 + seeded(productNumber + 43) * 2600);
      const stock = Math.round(seeded(productNumber + 47) * 120);
      const tags = [
        discountPercent ? "Sale" : "",
        rating >= 4.7 ? "Top Rated" : "",
        reviews > 1500 ? "Trending" : "",
        stock > 80 ? "Best Seller" : "",
        tagPool[Math.floor(seeded(productNumber + 53) * tagPool.length)]
      ].filter(Boolean);
      const images = imageSet(source);
      const title = source.title.toLowerCase().startsWith(brand.toLowerCase()) ? source.title : `${brand} ${source.title}`;
      const modifier = variantFor(category, subcategory, productNumber, index);
      const name = `${title} ${modifier} ${suffix}`.replace(/\s+/g, " ").trim();
      const description = buildDescription(source, category, subcategory, modifier);
      built.push({
        id: `LC-${String(productNumber).padStart(4, "0")}`,
        name,
        slug: `${slugify(name)}-${productNumber}`,
        category: category.name,
        categoryAccent: category.accent,
        categoryIcon: category.icon,
        subcategory,
        brand,
        price: basePrice,
        salePrice,
        discountPercent,
        rating,
        reviews,
        stock,
        image: images[0],
        gallery: [images[0], images[1] || images[0], images[2] || images[0]],
        description,
        longDescription:
          `${description} Each listing includes stock visibility, delivery estimates, protected checkout, and order tracking once payment is completed.`,
        tags: [...new Set(tags.length ? tags : [index % 2 ? "New" : "Fast Delivery"])],
        createdAt: Date.now() - Math.floor(seeded(productNumber + 59) * 1000 * 60 * 60 * 24 * 240),
        sold: Math.floor(seeded(productNumber + 61) * 7600),
        deliveryDays: 1 + Math.floor(seeded(productNumber + 67) * 6),
        imageSource: source.license ? source.license : "DummyJSON product image dataset"
      });
    }
  }
  return built;
}

export const products = generateProducts();

export function findProduct(idOrSlug) {
  return products.find((product) => product.id === idOrSlug || product.slug === idOrSlug);
}

export function relatedProducts(product, limit = 8) {
  return products
    .filter((item) => item.id !== product.id && (item.category === product.category || item.subcategory === product.subcategory || item.brand === product.brand))
    .sort((a, b) => b.rating + b.sold / 10000 - (a.rating + a.sold / 10000))
    .slice(0, limit);
}

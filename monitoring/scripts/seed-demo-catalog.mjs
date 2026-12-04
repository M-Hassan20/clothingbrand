#!/usr/bin/env node
/**
 * Seeds (or updates) categories and Pakistani/modest dress products through
 * the live Spring Boot REST API (no direct database access).
 *
 * Usage:
 *   $env:API_URL="http://13.53.143.139"
 *   $env:ADMIN_EMAIL="hausofhafsa@gmail.com"
 *   $env:ADMIN_PASSWORD="<password>"
 *   node monitoring/scripts/seed-demo-catalog.mjs
 */

const API_URL = (process.env.API_URL || "http://localhost:8080").replace(/\/$/, "");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "hausofhafsa@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Hafsa123";

const CATEGORIES = ["Abayas", "Pret", "Co-ord Sets", "Modest Outerwear"];

const IMG_ABAYA_EMBELLISHED = "https://images.unsplash.com/photo-1772474500365-c2c520545f44?auto=format&fit=crop&w=900&q=80";
const IMG_ABAYA_CLASSIC = "https://images.unsplash.com/photo-1772474569781-2fb1c6539f8c?auto=format&fit=crop&w=900&q=80";
const IMG_DESI_FESTIVE = "https://images.unsplash.com/photo-1743090834072-4f70339bc917?auto=format&fit=crop&w=900&q=80";
const IMG_DESI_GREEN = "https://images.unsplash.com/photo-1753981031189-27bb7bd1c079?auto=format&fit=crop&w=900&q=80";

const PRODUCTS = [
  {
    name: "Noor Silk Pleated Abaya",
    description: "Flowing black embellished abaya with delicate floral embroidery and lace cuff detailing.",
    brand: "Haus of Hafsah",
    category: "Abayas",
    thumbnailImage: IMG_ABAYA_EMBELLISHED,
    variants: [
      { size: "S", color: "Onyx", price: 12500, stockQuantity: 15, sku: "HOH-ABY-001-S", publicImageUrl: IMG_ABAYA_EMBELLISHED },
      { size: "M", color: "Onyx", price: 12500, stockQuantity: 20, sku: "HOH-ABY-001-M", publicImageUrl: IMG_ABAYA_EMBELLISHED },
    ],
  },
  {
    name: "Zaynab Embroidered Co-ord Set",
    description: "Emerald Pakistani festive ensemble with intricate zari embroidery and flowing dupatta.",
    brand: "Haus of Hafsah",
    category: "Co-ord Sets",
    thumbnailImage: IMG_DESI_GREEN,
    variants: [
      { size: "S", color: "Emerald", price: 9800, stockQuantity: 12, sku: "HOH-CRD-002-S", publicImageUrl: IMG_DESI_GREEN },
      { size: "L", color: "Emerald", price: 9800, stockQuantity: 10, sku: "HOH-CRD-002-L", publicImageUrl: IMG_DESI_GREEN },
    ],
  },
  {
    name: "Amina Embroidered Pret Kurta",
    description: "Hand-finished traditional Pakistani prêt ensemble with ornate border work and organza drape.",
    brand: "Haus of Hafsah",
    category: "Pret",
    thumbnailImage: IMG_DESI_FESTIVE,
    variants: [
      { size: "M", color: "Crimson", price: 7400, stockQuantity: 25, sku: "HOH-PRT-003-M", publicImageUrl: IMG_DESI_FESTIVE },
      { size: "L", color: "Crimson", price: 7400, stockQuantity: 18, sku: "HOH-PRT-003-L", publicImageUrl: IMG_DESI_FESTIVE },
    ],
  },
  {
    name: "Safiya Modest Longline Coat",
    description: "Structured modest outer layer crafted for effortless everyday layering and formal drape.",
    brand: "Haus of Hafsah",
    category: "Modest Outerwear",
    thumbnailImage: IMG_ABAYA_CLASSIC,
    variants: [
      { size: "S", color: "Charcoal", price: 15900, stockQuantity: 8, sku: "HOH-OUT-004-S", publicImageUrl: IMG_ABAYA_CLASSIC },
      { size: "M", color: "Charcoal", price: 15900, stockQuantity: 14, sku: "HOH-OUT-004-M", publicImageUrl: IMG_ABAYA_CLASSIC },
    ],
  },
  {
    name: "Layla Velvet Evening Abaya",
    description: "Evening modest abaya with subtle lace trim, flowing sleeves, and matching shayla.",
    brand: "Haus of Hafsah",
    category: "Abayas",
    thumbnailImage: IMG_ABAYA_CLASSIC,
    variants: [
      { size: "M", color: "Midnight", price: 14500, stockQuantity: 10, sku: "HOH-ABY-005-M", publicImageUrl: IMG_ABAYA_CLASSIC },
      { size: "L", color: "Midnight", price: 14500, stockQuantity: 9, sku: "HOH-ABY-005-L", publicImageUrl: IMG_ABAYA_CLASSIC },
    ],
  },
  {
    name: "Hafsa Festive Lawn Co-ord",
    description: "Lightweight embroidered Pakistani lawn tunic and matching flared trousers.",
    brand: "Haus of Hafsah",
    category: "Co-ord Sets",
    thumbnailImage: IMG_DESI_FESTIVE,
    variants: [
      { size: "S", color: "Rose", price: 8900, stockQuantity: 16, sku: "HOH-CRD-006-S", publicImageUrl: IMG_DESI_FESTIVE },
      { size: "M", color: "Rose", price: 8900, stockQuantity: 16, sku: "HOH-CRD-006-M", publicImageUrl: IMG_DESI_FESTIVE },
    ],
  },
];

async function apiJson(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, options);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { ok: res.ok, status: res.status, json };
}

async function main() {
  console.log(`Seeding via REST API at ${API_URL} ...`);

  const login = await apiJson("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });

  if (!login.ok || !login.json?.data?.token) {
    console.error("Admin login failed:", login.status, login.json);
    process.exit(1);
  }
  const token = login.json.data.token;
  console.log("Authenticated as admin.");

  const existingCatsRes = await apiJson("/api/categories");
  const catMap = new Map();
  for (const c of existingCatsRes.json?.data || []) {
    catMap.set(c.name.toLowerCase(), c.id);
  }

  for (const name of CATEGORIES) {
    if (catMap.has(name.toLowerCase())) {
      console.log(`Category exists: ${name} (id=${catMap.get(name.toLowerCase())})`);
      continue;
    }
    const created = await apiJson("/api/admin/categories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    });
    if (created.ok && created.json?.data?.id) {
      catMap.set(name.toLowerCase(), created.json.data.id);
      console.log(`Created category: ${name} (id=${created.json.data.id})`);
    } else {
      console.warn(`Failed creating category ${name}:`, created.status, created.json);
    }
  }

  const existingProdsRes = await apiJson("/api/products?size=100");
  const existingByName = new Map();
  for (const p of existingProdsRes.json?.data?.content || []) {
    existingByName.set(p.name.toLowerCase(), p);
  }

  for (const prod of PRODUCTS) {
    const categoryId = catMap.get(prod.category.toLowerCase());
    if (!categoryId) {
      console.warn(`Skipping ${prod.name}: missing categoryId for ${prod.category}`);
      continue;
    }

    const existing = existingByName.get(prod.name.toLowerCase());
    if (existing) {
      const updated = await apiJson(`/api/admin/products/${existing.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: prod.name,
          description: prod.description,
          brand: prod.brand,
          categoryId,
          isActive: true,
          thumbnailImage: prod.thumbnailImage,
        }),
      });
      if (updated.ok) {
        console.log(`Updated product image: ${prod.name} (id=${existing.id})`);
      } else {
        console.warn(`Failed updating product ${prod.name}:`, updated.status, updated.json);
      }
      continue;
    }

    const payload = {
      name: prod.name,
      description: prod.description,
      brand: prod.brand,
      categoryId,
      isActive: true,
      thumbnailImage: prod.thumbnailImage,
      variants: prod.variants,
    };

    const form = new FormData();
    form.append("product", new Blob([JSON.stringify(payload)], { type: "application/json" }));

    const res = await apiJson("/api/admin/products", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });

    if (res.ok) {
      console.log(`Created product: ${prod.name} (id=${res.json?.data?.id})`);
    } else {
      console.warn(`Failed creating product ${prod.name}:`, res.status, res.json);
    }
  }

  console.log("API seeding complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

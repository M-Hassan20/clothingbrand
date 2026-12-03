#!/usr/bin/env node
/**
 * Seeds categories and products through the live Spring Boot REST API
 * (no direct database access). Uses Unsplash image URLs already whitelisted
 * in frontend/next.config.ts.
 *
 * Usage:
 *   API_URL=http://<EC2_IP> ADMIN_EMAIL=hausofhafsa@gmail.com ADMIN_PASSWORD=... node monitoring/scripts/seed-demo-catalog.mjs
 */

const API_URL = (process.env.API_URL || "http://localhost:8080").replace(/\/$/, "");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "hausofhafsa@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Hafsa123";

const CATEGORIES = ["Abayas", "Pret", "Co-ord Sets", "Modest Outerwear"];

const PRODUCTS = [
  {
    name: "Noor Silk Pleated Abaya",
    description: "Flowing matte silk abaya with delicate knife pleats and pearl cuff detailing.",
    brand: "Haus of Hafsah",
    category: "Abayas",
    thumbnailImage: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
    variants: [
      { size: "S", color: "Champagne", price: 12500, stockQuantity: 15, sku: "HOH-ABY-001-S", publicImageUrl: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80" },
      { size: "M", color: "Champagne", price: 12500, stockQuantity: 20, sku: "HOH-ABY-001-M", publicImageUrl: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    name: "Zaynab Linen Kimono Set",
    description: "Breathable linen open kimono paired with tailored wide-leg trousers for everyday elegance.",
    brand: "Haus of Hafsah",
    category: "Co-ord Sets",
    thumbnailImage: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    variants: [
      { size: "S", color: "Sand", price: 9800, stockQuantity: 12, sku: "HOH-CRD-002-S", publicImageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80" },
      { size: "L", color: "Sand", price: 9800, stockQuantity: 10, sku: "HOH-CRD-002-L", publicImageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    name: "Amina Embroidered Pret Kurta",
    description: "Hand-finished tonal embroidery on soft cotton lawn with relaxed straight silhouette.",
    brand: "Haus of Hafsah",
    category: "Pret",
    thumbnailImage: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80",
    variants: [
      { size: "M", color: "Ivory", price: 7400, stockQuantity: 25, sku: "HOH-PRT-003-M", publicImageUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80" },
      { size: "L", color: "Ivory", price: 7400, stockQuantity: 18, sku: "HOH-PRT-003-L", publicImageUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    name: "Safiya Belted Trench Coat",
    description: "Structured modest trench crafted from heavyweight twill with storm flaps and tie waist.",
    brand: "Haus of Hafsah",
    category: "Modest Outerwear",
    thumbnailImage: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80",
    variants: [
      { size: "S", color: "Camel", price: 15900, stockQuantity: 8, sku: "HOH-OUT-004-S", publicImageUrl: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80" },
      { size: "M", color: "Camel", price: 15900, stockQuantity: 14, sku: "HOH-OUT-004-M", publicImageUrl: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    name: "Layla Velvet Evening Abaya",
    description: "Deep midnight velvet evening abaya with subtle satin lapel trim and matching shayla.",
    brand: "Haus of Hafsah",
    category: "Abayas",
    thumbnailImage: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80",
    variants: [
      { size: "M", color: "Midnight", price: 14500, stockQuantity: 10, sku: "HOH-ABY-005-M", publicImageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80" },
      { size: "L", color: "Midnight", price: 14500, stockQuantity: 9, sku: "HOH-ABY-005-L", publicImageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    name: "Hafsa Ribbed Knit Co-ord",
    description: "Cozy ribbed knit tunic and matching wide-leg pants designed for effortless modest layering.",
    brand: "Haus of Hafsah",
    category: "Co-ord Sets",
    thumbnailImage: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80",
    variants: [
      { size: "S", color: "Oatmeal", price: 8900, stockQuantity: 16, sku: "HOH-CRD-006-S", publicImageUrl: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80" },
      { size: "M", color: "Oatmeal", price: 8900, stockQuantity: 16, sku: "HOH-CRD-006-M", publicImageUrl: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80" },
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

  // 1. Authenticate as ADMIN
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

  // 2. Fetch or create categories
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

  // 3. Fetch existing product names to avoid duplicates
  const existingProdsRes = await apiJson("/api/products?size=100");
  const existingNames = new Set(
    (existingProdsRes.json?.data?.content || []).map((p) => p.name.toLowerCase())
  );

  // 4. Create products via multipart/form-data
  for (const prod of PRODUCTS) {
    if (existingNames.has(prod.name.toLowerCase())) {
      console.log(`Product exists, skipping: ${prod.name}`);
      continue;
    }

    const categoryId = catMap.get(prod.category.toLowerCase());
    if (!categoryId) {
      console.warn(`Skipping ${prod.name}: missing categoryId for ${prod.category}`);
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

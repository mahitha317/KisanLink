import { Router } from "express";
import { z } from "zod";
import { db, newId, ProductRow, UserRow } from "../db";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";

// GET /api/products?search=&location=&maxPrice=
router.get("/", (req, res) => {
  const { search, location, maxPrice } = req.query as Record<string, string | undefined>;

  const products = db
    .prepare("SELECT * FROM products ORDER BY createdAt DESC")
    .all() as ProductRow[];

  const filtered = products.filter((p) => {
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.farmerName.toLowerCase().includes(search.toLowerCase());

    const matchesLocation = !location || location === "All" || p.location === location;

    const matchesPrice = !maxPrice || Number(p.price) <= Number(maxPrice);

    return matchesSearch && matchesLocation && matchesPrice;
  });

  res.json(filtered);
});

// GET /api/products/mine — farmer's own listings (must precede /:id)
router.get("/mine", requireAuth, requireRole("farmer"), (req, res) => {
  const products = db
    .prepare("SELECT * FROM products WHERE farmerId = ? ORDER BY createdAt DESC")
    .all(req.user!.userId) as ProductRow[];
  res.json(products);
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id) as
    | ProductRow
    | undefined;
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

const createSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
  unit: z.string().min(1).default("kg"),
  location: z.string().min(1),
  quantity: z.number().nonnegative().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
});

// POST /api/products — farmer only
router.post("/", requireAuth, requireRole("farmer"), (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
  }

  const farmer = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user!.userId) as
    | UserRow
    | undefined;
  if (!farmer) return res.status(404).json({ error: "Farmer not found" });

  const { name, price, unit, location, quantity, description, image } = parsed.data;
  const id = newId();

  db.prepare(
    `INSERT INTO products (id, name, price, unit, location, quantity, description, image, farmerId, farmerName, farmerEmail)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    name,
    price,
    unit,
    location,
    quantity ?? null,
    description ?? null,
    image || DEFAULT_IMAGE,
    farmer.id,
    farmer.name,
    farmer.email
  );

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as ProductRow;
  res.status(201).json(product);
});

const updateSchema = createSchema.partial();

// PUT /api/products/:id — owner farmer only
router.put("/:id", requireAuth, requireRole("farmer"), (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
  }

  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id) as
    | ProductRow
    | undefined;
  if (!existing) return res.status(404).json({ error: "Product not found" });
  if (existing.farmerId !== req.user!.userId) {
    return res.status(403).json({ error: "You can only edit your own products" });
  }

  const merged = { ...existing, ...parsed.data };

  db.prepare(
    `UPDATE products SET name = ?, price = ?, unit = ?, location = ?, quantity = ?, description = ?, image = ?
     WHERE id = ?`
  ).run(
    merged.name,
    merged.price,
    merged.unit,
    merged.location,
    merged.quantity ?? null,
    merged.description ?? null,
    merged.image,
    req.params.id
  );

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id) as ProductRow;
  res.json(product);
});

// DELETE /api/products/:id — owner farmer only
router.delete("/:id", requireAuth, requireRole("farmer"), (req, res) => {
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id) as
    | ProductRow
    | undefined;
  if (!existing) return res.status(404).json({ error: "Product not found" });
  if (existing.farmerId !== req.user!.userId) {
    return res.status(403).json({ error: "You can only delete your own products" });
  }

  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

export default router;

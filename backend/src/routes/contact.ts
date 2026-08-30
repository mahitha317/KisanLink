import { Router } from "express";
import { z } from "zod";
import { db, newId, ContactRequestRow, ProductRow } from "../db";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth";

const router = Router();

const createSchema = z.object({
  productId: z.string().min(1),
  buyerName: z.string().min(1),
  buyerEmail: z.string().email(),
  message: z.string().min(1),
});

// POST /api/contact — works for logged-in or guest buyers
router.post("/", optionalAuth, (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
  }

  const product = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(parsed.data.productId) as ProductRow | undefined;
  if (!product) return res.status(404).json({ error: "Product not found" });

  const id = newId();

  db.prepare(
    `INSERT INTO contact_requests (id, productId, productName, farmerName, buyerId, buyerName, buyerEmail, message)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    product.id,
    product.name,
    product.farmerName,
    req.user?.userId ?? null,
    parsed.data.buyerName,
    parsed.data.buyerEmail,
    parsed.data.message
  );

  const contactRequest = db
    .prepare("SELECT * FROM contact_requests WHERE id = ?")
    .get(id) as ContactRequestRow;
  res.status(201).json(contactRequest);
});

// GET /api/contact/received — farmer only, messages about their products
router.get("/received", requireAuth, requireRole("farmer"), (req, res) => {
  const requests = db
    .prepare(
      `SELECT c.* FROM contact_requests c
       JOIN products p ON p.id = c.productId
       WHERE p.farmerId = ?
       ORDER BY c.createdAt DESC`
    )
    .all(req.user!.userId) as ContactRequestRow[];
  res.json(requests);
});

export default router;

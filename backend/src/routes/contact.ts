import { Router } from "express";
import { z } from "zod";
import {
  query,
  queryOne,
  newId,
  ContactRequestRow,
  ProductRow,
} from "../db";
import {
  optionalAuth,
  requireAuth,
  requireRole,
} from "../middleware/auth";

const router = Router();

const createSchema = z.object({
  productId: z.string().min(1),
  buyerName: z.string().min(1),
  buyerEmail: z.string().email(),
  message: z.string().min(1),
});

// POST /api/contact — works for logged-in or guest buyers
router.post("/", optionalAuth, async (req, res) => {
  try {
    const parsed = createSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error:
          parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const product = await queryOne<ProductRow>(
      `SELECT
        "id",
        "name",
        "price",
        "unit",
        "location",
        "quantity",
        "description",
        "image",
        "farmerId",
        "farmerName",
        "farmerEmail",
        "createdAt"
       FROM products
       WHERE "id" = $1`,
      [parsed.data.productId]
    );

    if (!product) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    const id = newId();

    await query(
      `INSERT INTO contact_requests
        (
          "id",
          "productId",
          "productName",
          "farmerName",
          "buyerId",
          "buyerName",
          "buyerEmail",
          "message"
        )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        id,
        product.id,
        product.name,
        product.farmerName,
        req.user?.userId ?? null,
        parsed.data.buyerName,
        parsed.data.buyerEmail,
        parsed.data.message,
      ]
    );

    const contactRequest =
      await queryOne<ContactRequestRow>(
        `SELECT *
         FROM contact_requests
         WHERE "id" = $1`,
        [id]
      );

    if (!contactRequest) {
      return res.status(500).json({
        error: "Could not create contact request.",
      });
    }

    return res.status(201).json(contactRequest);
  } catch (error) {
    console.error("Contact request error:", error);

    return res.status(500).json({
      error: "Could not create contact request.",
    });
  }
});

// GET /api/contact/received
// Farmer only — messages about their products
router.get(
  "/received",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const requests = await query<ContactRequestRow>(
        `SELECT c.*
         FROM contact_requests c
         JOIN products p
           ON p."id" = c."productId"
         WHERE p."farmerId" = $1
         ORDER BY c."createdAt" DESC`,
        [req.user!.userId]
      );

      return res.json(requests);
    } catch (error) {
      console.error(
        "Get contact requests error:",
        error
      );

      return res.status(500).json({
        error: "Could not get contact requests.",
      });
    }
  }
);

export default router;
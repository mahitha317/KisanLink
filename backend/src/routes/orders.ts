import { Router } from "express";
import { z } from "zod";
import { db, newId, OrderRow, ProductRow, UserRow } from "../db";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

const createOrderSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().positive(),
  address: z.string().min(1),
  buyerName: z.string().min(1).optional(),
  buyerEmail: z.string().email().optional(),
});

// POST /api/orders — buyer only
router.post("/", requireAuth, requireRole("buyer"), (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.errors[0]?.message || "Invalid input",
    });
  }

  const buyer = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(req.user!.userId) as UserRow | undefined;

  if (!buyer) {
    return res.status(404).json({ error: "Buyer not found" });
  }

  const product = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(parsed.data.productId) as ProductRow | undefined;

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  const requestedQuantity = parsed.data.quantity;

  // Check available quantity
  if (
    product.quantity !== null &&
    requestedQuantity > product.quantity
  ) {
    return res.status(400).json({
      error: `Only ${product.quantity} kg available. Please enter a smaller quantity.`,
    });
  }

  const totalPrice = requestedQuantity * product.price;
  const id = newId();

  // Reserve the requested quantity when the order is created.
  // This prevents multiple buyers from ordering more than the
  // available stock.
  const createOrder = db.transaction(() => {
    if (product.quantity !== null) {
      const result = db
        .prepare(
          `UPDATE products
           SET quantity = quantity - ?
           WHERE id = ? AND quantity >= ?`
        )
        .run(requestedQuantity, product.id, requestedQuantity);

      // Protect against two buyers ordering the last stock
      // at almost the same time.
      if (result.changes === 0) {
        throw new Error("INSUFFICIENT_STOCK");
      }
    }

    db.prepare(
      `INSERT INTO orders (
        id,
        productId,
        productName,
        farmerName,
        farmerEmail,
        buyerId,
        buyerName,
        buyerEmail,
        quantity,
        pricePerKg,
        totalPrice,
        address,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`
    ).run(
      id,
      product.id,
      product.name,
      product.farmerName,
      product.farmerEmail,
      buyer.id,
      parsed.data.buyerName || buyer.name,
      parsed.data.buyerEmail || buyer.email,
      requestedQuantity,
      product.price,
      totalPrice,
      parsed.data.address
    );
  });

  try {
    createOrder();
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      const latestProduct = db
        .prepare("SELECT quantity FROM products WHERE id = ?")
        .get(product.id) as { quantity: number | null } | undefined;

      return res.status(400).json({
        error: `Only ${latestProduct?.quantity ?? 0} kg available. Please enter a smaller quantity.`,
      });
    }

    console.error(error);

    return res.status(500).json({
      error: "Could not create order.",
    });
  }

  const order = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(id) as OrderRow;

  res.status(201).json(order);
});

// GET /api/orders/mine — buyer's own orders
router.get("/mine", requireAuth, requireRole("buyer"), (req, res) => {
  const orders = db
    .prepare(
      "SELECT * FROM orders WHERE buyerId = ? ORDER BY createdAt DESC"
    )
    .all(req.user!.userId) as OrderRow[];

  res.json(orders);
});

// GET /api/orders/received — orders for the farmer's products
router.get("/received", requireAuth, requireRole("farmer"), (req, res) => {
  const orders = db
    .prepare(
      `SELECT o.* FROM orders o
       JOIN products p ON p.id = o.productId
       WHERE p.farmerId = ?
       ORDER BY o.createdAt DESC`
    )
    .all(req.user!.userId) as OrderRow[];

  res.json(orders);
});

const statusSchema = z.object({
  status: z.enum(["Pending", "Accepted", "Rejected", "Completed"]),
});

// PATCH /api/orders/:id/status — farmer who owns the product only
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("farmer"),
  (req, res) => {
    const parsed = statusSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const order = db
      .prepare(
        `SELECT
           o.*,
           p.farmerId as productFarmerId,
           p.quantity as currentQuantity
         FROM orders o
         JOIN products p ON p.id = o.productId
         WHERE o.id = ?`
      )
      .get(req.params.id) as
      | (OrderRow & {
          productFarmerId: string | null;
          currentQuantity: number | null;
        })
      | undefined;

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.productFarmerId !== req.user!.userId) {
      return res.status(403).json({
        error: "You can only update orders for your own products",
      });
    }

    const oldStatus = order.status;
    const newStatus = parsed.data.status;

    // No need to do anything if status is unchanged
    if (oldStatus === newStatus) {
      return res.json(order);
    }

    // Once completed, don't allow changing it again
    if (oldStatus === "Completed") {
      return res.status(400).json({
        error: "Completed orders cannot be changed.",
      });
    }

    // If a reserved order is rejected, return its quantity
    // back to the farmer's available stock.
    if (
      oldStatus === "Pending" &&
      newStatus === "Rejected" &&
      order.currentQuantity !== null
    ) {
      db.transaction(() => {
        db.prepare(
          `UPDATE products
           SET quantity = quantity + ?
           WHERE id = ?`
        ).run(order.quantity, order.productId);

        db.prepare(
          "UPDATE orders SET status = ? WHERE id = ?"
        ).run(newStatus, req.params.id);
      })();
    } else {
      db.prepare(
        "UPDATE orders SET status = ? WHERE id = ?"
      ).run(newStatus, req.params.id);
    }

    const updated = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(req.params.id) as OrderRow;

    res.json(updated);
  }
);

export default router;
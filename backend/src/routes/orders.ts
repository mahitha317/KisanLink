import { Router } from "express";
import { z } from "zod";
import {
  query,
  queryOne,
  transaction,
  newId,
  OrderRow,
  ProductRow,
  UserRow,
} from "../db";
import {
  requireAuth,
  requireRole,
} from "../middleware/auth";

const router = Router();

const createOrderSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().positive(),
  address: z.string().min(1),
  buyerName: z.string().min(1).optional(),
  buyerEmail: z.string().email().optional(),
});

// POST /api/orders — buyer only
router.post(
  "/",
  requireAuth,
  requireRole("buyer"),
  async (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error:
          parsed.error.errors[0]?.message ||
          "Invalid input",
      });
    }

    try {
      const buyer = await queryOne<UserRow>(
        `SELECT *
         FROM users
         WHERE "id" = $1`,
        [req.user!.userId]
      );

      if (!buyer) {
        return res.status(404).json({
          error: "Buyer not found",
        });
      }

      const product = await queryOne<ProductRow>(
        `SELECT *
         FROM products
         WHERE "id" = $1`,
        [parsed.data.productId]
      );

      if (!product) {
        return res.status(404).json({
          error: "Product not found",
        });
      }

      const requestedQuantity = parsed.data.quantity;

      if (
        product.quantity !== null &&
        requestedQuantity > product.quantity
      ) {
        return res.status(400).json({
          error: `Only ${product.quantity} kg available. Please enter a smaller quantity.`,
        });
      }

      const totalPrice =
        requestedQuantity * product.price;

      const id = newId();

      await transaction(async (client) => {
        // Reserve the quantity safely.
        if (product.quantity !== null) {
          const result = await client.query(
            `UPDATE products
             SET "quantity" = "quantity" - $1
             WHERE "id" = $2
               AND "quantity" >= $1`,
            [
              requestedQuantity,
              product.id,
            ]
          );

          if (result.rowCount === 0) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        }

        await client.query(
          `INSERT INTO orders (
            "id",
            "productId",
            "productName",
            "farmerName",
            "farmerEmail",
            "buyerId",
            "buyerName",
            "buyerEmail",
            "quantity",
            "pricePerKg",
            "totalPrice",
            "address",
            "status"
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            $9,
            $10,
            $11,
            $12,
            'Pending'
          )`,
          [
            id,
            product.id,
            product.name,
            product.farmerName,
            product.farmerEmail,
            buyer.id,
            parsed.data.buyerName ||
              buyer.name,
            parsed.data.buyerEmail ||
              buyer.email,
            requestedQuantity,
            product.price,
            totalPrice,
            parsed.data.address,
          ]
        );
      });

      const order = await queryOne<OrderRow>(
        `SELECT *
         FROM orders
         WHERE "id" = $1`,
        [id]
      );

      if (!order) {
        return res.status(500).json({
          error: "Order could not be created.",
        });
      }

      return res.status(201).json(order);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "INSUFFICIENT_STOCK"
      ) {
        const latestProduct =
          await queryOne<{
            quantity: number | null;
          }>(
            `SELECT "quantity"
             FROM products
             WHERE "id" = $1`,
            [parsed.data.productId]
          );

        return res.status(400).json({
          error: `Only ${
            latestProduct?.quantity ?? 0
          } kg available. Please enter a smaller quantity.`,
        });
      }

      console.error(
        "Create order error:",
        error
      );

      return res.status(500).json({
        error: "Could not create order.",
      });
    }
  }
);

// GET /api/orders/mine — buyer's own orders
router.get(
  "/mine",
  requireAuth,
  requireRole("buyer"),
  async (req, res) => {
    try {
      const orders = await query<OrderRow>(
        `SELECT *
         FROM orders
         WHERE "buyerId" = $1
         ORDER BY "createdAt" DESC`,
        [req.user!.userId]
      );

      return res.json(orders);
    } catch (error) {
      console.error(
        "Get buyer orders error:",
        error
      );

      return res.status(500).json({
        error: "Could not get your orders.",
      });
    }
  }
);

// GET /api/orders/received — farmer's received orders
router.get(
  "/received",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const orders = await query<OrderRow>(
        `SELECT o.*
         FROM orders o
         JOIN products p
           ON p."id" = o."productId"
         WHERE p."farmerId" = $1
         ORDER BY o."createdAt" DESC`,
        [req.user!.userId]
      );

      return res.json(orders);
    } catch (error) {
      console.error(
        "Get received orders error:",
        error
      );

      return res.status(500).json({
        error: "Could not get received orders.",
      });
    }
  }
);

const statusSchema = z.object({
  status: z.enum([
    "Pending",
    "Accepted",
    "Rejected",
    "Completed",
  ]),
});

// PATCH /api/orders/:id/status
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    const parsed = statusSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      return res.status(400).json({
        error:
          parsed.error.errors[0]?.message ||
          "Invalid input",
      });
    }

    try {
      const order = await queryOne<
        OrderRow & {
          productFarmerId: string | null;
          currentQuantity: number | null;
        }
      >(
        `SELECT
           o.*,
           p."farmerId" AS "productFarmerId",
           p."quantity" AS "currentQuantity"
         FROM orders o
         JOIN products p
           ON p."id" = o."productId"
         WHERE o."id" = $1`,
        [req.params.id]
      );

      if (!order) {
        return res.status(404).json({
          error: "Order not found",
        });
      }

      if (
        order.productFarmerId !==
        req.user!.userId
      ) {
        return res.status(403).json({
          error:
            "You can only update orders for your own products",
        });
      }

      const oldStatus = order.status;
      const newStatus = parsed.data.status;

      if (oldStatus === newStatus) {
        return res.json(order);
      }

      if (oldStatus === "Completed") {
        return res.status(400).json({
          error:
            "Completed orders cannot be changed.",
        });
      }

      // If a pending order is rejected,
      // return its reserved quantity.
      if (
        oldStatus === "Pending" &&
        newStatus === "Rejected" &&
        order.currentQuantity !== null
      ) {
        await transaction(async (client) => {
          await client.query(
            `UPDATE products
             SET "quantity" =
               "quantity" + $1
             WHERE "id" = $2`,
            [
              order.quantity,
              order.productId,
            ]
          );

          await client.query(
            `UPDATE orders
             SET "status" = $1
             WHERE "id" = $2`,
            [
              newStatus,
              req.params.id,
            ]
          );
        });
      } else {
        await query(
          `UPDATE orders
           SET "status" = $1
           WHERE "id" = $2`,
          [
            newStatus,
            req.params.id,
          ]
        );
      }

      const updated =
        await queryOne<OrderRow>(
          `SELECT *
           FROM orders
           WHERE "id" = $1`,
          [req.params.id]
        );

      return res.json(updated);
    } catch (error) {
      console.error(
        "Update order status error:",
        error
      );

      return res.status(500).json({
        error:
          "Could not update order status.",
      });
    }
  }
);

export default router;
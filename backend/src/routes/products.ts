import { Router } from "express";
import { z } from "zod";
import {
  query,
  queryOne,
  newId,
  ProductRow,
  UserRow,
} from "../db";
import {
  requireAuth,
  requireRole,
} from "../middleware/auth";

const router = Router();

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";

const getProductImage = (name: string) => {
  const product = name.toLowerCase();

  if (product.includes("potato")) {
    return "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800";
  }

  if (product.includes("rice")) {
    return "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=800";
  }

  if (product.includes("tomato")) {
    return "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=800";
  }

  if (product.includes("banana")) {
    return "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800";
  }

  if (product.includes("wheat")) {
    return "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800";
  }

  if (product.includes("onion")) {
    return "https://images.unsplash.com/photo-1508747703725-7197776375106?w=800";
  }

  return DEFAULT_IMAGE;
};
// GET /api/products?search=&location=&maxPrice=
router.get("/", async (req, res) => {
  try {
    const {
      search,
      location,
      maxPrice,
    } = req.query as Record<
      string,
      string | undefined
    >;

    const products = await query<ProductRow>(
      `SELECT *
       FROM products
       ORDER BY "createdAt" DESC`
    );

    const filtered = products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        p.farmerName
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesLocation =
        !location ||
        location === "All" ||
        p.location === location;

      const matchesPrice =
        !maxPrice ||
        Number(p.price) <= Number(maxPrice);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesPrice
      );
    });

    return res.json(filtered);
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      error: "Could not get products.",
    });
  }
});

// GET /api/products/mine
router.get(
  "/mine",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const products = await query<ProductRow>(
        `SELECT *
         FROM products
         WHERE "farmerId" = $1
         ORDER BY "createdAt" DESC`,
        [req.user!.userId]
      );

      return res.json(products);
    } catch (error) {
      console.error("Get farmer products error:", error);

      return res.status(500).json({
        error: "Could not get your products.",
      });
    }
  }
);

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const product = await queryOne<ProductRow>(
      `SELECT *
       FROM products
       WHERE "id" = $1`,
      [req.params.id]
    );

    if (!product) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    return res.json(product);
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      error: "Could not get product.",
    });
  }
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
router.post(
  "/",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const parsed = createSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          error:
            parsed.error.errors[0]?.message ||
            "Invalid input",
        });
      }

      const farmer = await queryOne<UserRow>(
        `SELECT *
         FROM users
         WHERE "id" = $1`,
        [req.user!.userId]
      );

      if (!farmer) {
        return res.status(404).json({
          error: "Farmer not found",
        });
      }

      const {
        name,
        price,
        unit,
        location,
        quantity,
        description,
        image,
      } = parsed.data;

      const id = newId();

      await query(
        `INSERT INTO products
          (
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
            "farmerEmail"
          )
         VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          id,
          name,
          price,
          unit,
          location,
          quantity ?? null,
          description ?? null,
          image || getProductImage(name),
          farmer.id,
          farmer.name,
          farmer.email,
        ]
      );

      const product = await queryOne<ProductRow>(
        `SELECT *
         FROM products
         WHERE "id" = $1`,
        [id]
      );

      if (!product) {
        return res.status(500).json({
          error: "Product could not be created.",
        });
      }

      return res.status(201).json(product);
    } catch (error) {
      console.error("Create product error:", error);

      return res.status(500).json({
        error: "Could not create product.",
      });
    }
  }
);

const updateSchema = createSchema.partial();

// PUT /api/products/:id — owner farmer only
router.put(
  "/:id",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const parsed = updateSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          error:
            parsed.error.errors[0]?.message ||
            "Invalid input",
        });
      }

      const existing = await queryOne<ProductRow>(
        `SELECT *
         FROM products
         WHERE "id" = $1`,
        [req.params.id]
      );

      if (!existing) {
        return res.status(404).json({
          error: "Product not found",
        });
      }

      if (existing.farmerId !== req.user!.userId) {
        return res.status(403).json({
          error:
            "You can only edit your own products",
        });
      }

      const merged = {
        ...existing,
        ...parsed.data,
      };

      await query(
        `UPDATE products
         SET
           "name" = $1,
           "price" = $2,
           "unit" = $3,
           "location" = $4,
           "quantity" = $5,
           "description" = $6,
           "image" = $7
         WHERE "id" = $8`,
        [
          merged.name,
          merged.price,
          merged.unit,
          merged.location,
          merged.quantity ?? null,
          merged.description ?? null,
          merged.image || DEFAULT_IMAGE,
          req.params.id,
        ]
      );

      const product = await queryOne<ProductRow>(
        `SELECT *
         FROM products
         WHERE "id" = $1`,
        [req.params.id]
      );

      return res.json(product);
    } catch (error) {
      console.error("Update product error:", error);

      return res.status(500).json({
        error: "Could not update product.",
      });
    }
  }
);

// DELETE /api/products/:id — owner farmer only
router.delete(
  "/:id",
  requireAuth,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const existing = await queryOne<ProductRow>(
        `SELECT *
         FROM products
         WHERE "id" = $1`,
        [req.params.id]
      );

      if (!existing) {
        return res.status(404).json({
          error: "Product not found",
        });
      }

      if (existing.farmerId !== req.user!.userId) {
        return res.status(403).json({
          error:
            "You can only delete your own products",
        });
      }

      await query(
        `DELETE FROM products
         WHERE "id" = $1`,
        [req.params.id]
      );

      return res.status(204).send();
    } catch (error) {
      console.error("Delete product error:", error);

      return res.status(500).json({
        error: "Could not delete product.",
      });
    }
  }
);

export default router;
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { randomUUID } from "crypto";
import { query, queryOne, UserRow } from "../db";
import { signToken } from "../utils/jwt";
import { requireAuth } from "../middleware/auth";

const router = Router();

function toPublicUser(user: UserRow) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    role: user.role,
  };
}

// ---------- Register ----------

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  location: z.string().min(1),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["farmer", "buyer"]),
});

router.post("/register", async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error:
          parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const {
      name,
      email,
      phone,
      location,
      password,
      role,
    } = parsed.data;

    const normalizedEmail = email.toLowerCase();

    // Check whether account already exists
    const existing = await queryOne<UserRow>(
      `SELECT
        "id",
        "name",
        "email",
        "phone",
        "location",
        "passwordHash",
        "role",
        "createdAt"
       FROM users
       WHERE "email" = $1`,
      [normalizedEmail]
    );

    if (existing) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate user ID
    const id = randomUUID();

    // Insert user into Supabase PostgreSQL
    await query(
      `INSERT INTO users
        ("id", "name", "email", "phone", "location", "passwordHash", "role")
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        id,
        name,
        normalizedEmail,
        phone,
        location,
        passwordHash,
        role,
      ]
    );

    // Get newly created user
    const user = await queryOne<UserRow>(
      `SELECT
        "id",
        "name",
        "email",
        "phone",
        "location",
        "passwordHash",
        "role",
        "createdAt"
       FROM users
       WHERE "id" = $1`,
      [id]
    );

    if (!user) {
      return res.status(500).json({
        error: "User could not be created.",
      });
    }

    // Create JWT
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return res.status(201).json({
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      error: "Could not create account.",
    });
  }
});

// ---------- Login ----------

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["farmer", "buyer"]),
});

router.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error:
          parsed.error.errors[0]?.message || "Invalid input",
      });
    }

    const {
      email,
      password,
      role,
    } = parsed.data;

    const user = await queryOne<UserRow>(
      `SELECT
        "id",
        "name",
        "email",
        "phone",
        "location",
        "passwordHash",
        "role",
        "createdAt"
       FROM users
       WHERE "email" = $1`,
      [email.toLowerCase()]
    );

    // Check account and role
    if (!user || user.role !== role) {
      return res.status(401).json({
        error: "Invalid email, password, or account type.",
      });
    }

    // Check password
    const valid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!valid) {
      return res.status(401).json({
        error: "Invalid email, password, or account type.",
      });
    }

    // Create JWT
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return res.json({
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      error: "Could not log in.",
    });
  }
});

// ---------- Current User ----------

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await queryOne<UserRow>(
      `SELECT
        "id",
        "name",
        "email",
        "phone",
        "location",
        "passwordHash",
        "role",
        "createdAt"
       FROM users
       WHERE "id" = $1`,
      [req.user!.userId]
    );

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    return res.json(toPublicUser(user));
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      error: "Could not get user.",
    });
  }
});

export default router;
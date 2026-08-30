import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db, newId, UserRow } from "../db";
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

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  location: z.string().min(1),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["farmer", "buyer"]),
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
  }
  const { name, email, phone, location, password, role } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(normalizedEmail) as UserRow | undefined;

  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const id = newId();

  db.prepare(
    `INSERT INTO users (id, name, email, phone, location, passwordHash, role)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, name, normalizedEmail, phone, location, passwordHash, role);

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow;
  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  res.status(201).json({ token, user: toPublicUser(user) });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["farmer", "buyer"]),
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
  }
  const { email, password, role } = parsed.data;

  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase()) as UserRow | undefined;

  if (!user || user.role !== role) {
    return res.status(401).json({ error: "Invalid email, password, or account type." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email, password, or account type." });
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  res.json({ token, user: toPublicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user!.userId) as
    | UserRow
    | undefined;
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(toPublicUser(user));
});

export default router;

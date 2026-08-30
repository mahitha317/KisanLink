import Database from "better-sqlite3";
import path from "path";
import { randomUUID } from "crypto";

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, "..", "kisanlink.db");

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  location TEXT NOT NULL,
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('farmer','buyer')),
  createdAt TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  unit TEXT NOT NULL DEFAULT 'kg',
  location TEXT NOT NULL,
  quantity REAL,
  description TEXT,
  image TEXT NOT NULL,
  farmerId TEXT,
  farmerName TEXT NOT NULL,
  farmerEmail TEXT,
  createdAt TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (farmerId) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  productId TEXT NOT NULL,
  productName TEXT NOT NULL,
  farmerName TEXT NOT NULL,
  farmerEmail TEXT,
  buyerId TEXT,
  buyerName TEXT NOT NULL,
  buyerEmail TEXT NOT NULL,
  quantity REAL NOT NULL,
  pricePerKg REAL NOT NULL,
  totalPrice REAL NOT NULL,
  address TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Accepted','Rejected','Completed')),
  createdAt TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (buyerId) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS contact_requests (
  id TEXT PRIMARY KEY,
  productId TEXT NOT NULL,
  productName TEXT NOT NULL,
  farmerName TEXT NOT NULL,
  buyerId TEXT,
  buyerName TEXT NOT NULL,
  buyerEmail TEXT NOT NULL,
  message TEXT NOT NULL,
  createdAt TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (buyerId) REFERENCES users(id) ON DELETE SET NULL
);
`);

export function newId(): string {
  return randomUUID();
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  passwordHash: string;
  role: "farmer" | "buyer";
  createdAt: string;
}

export interface ProductRow {
  id: string;
  name: string;
  price: number;
  unit: string;
  location: string;
  quantity: number | null;
  description: string | null;
  image: string;
  farmerId: string | null;
  farmerName: string;
  farmerEmail: string | null;
  createdAt: string;
}

export interface OrderRow {
  id: string;
  productId: string;
  productName: string;
  farmerName: string;
  farmerEmail: string | null;
  buyerId: string | null;
  buyerName: string;
  buyerEmail: string;
  quantity: number;
  pricePerKg: number;
  totalPrice: number;
  address: string;
  status: "Pending" | "Accepted" | "Rejected" | "Completed";
  createdAt: string;
}

export interface ContactRequestRow {
  id: string;
  productId: string;
  productName: string;
  farmerName: string;
  buyerId: string | null;
  buyerName: string;
  buyerEmail: string;
  message: string;
  createdAt: string;
}

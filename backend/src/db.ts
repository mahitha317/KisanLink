import "dotenv/config";
import { Pool, PoolClient, QueryResultRow } from "pg";
import { randomUUID } from "crypto";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in .env");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T | undefined> {
  const result = await pool.query<T>(text, params);
  return result.rows[0];
}

export async function transaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await callback(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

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
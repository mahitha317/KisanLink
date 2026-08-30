// Central API client for talking to the KisanLink backend.
// Set VITE_API_URL in a .env file to point at a deployed backend;
// defaults to the local dev server on port 4000.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export type Role = "farmer" | "buyer";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  role: Role;
}

export interface Product {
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

export interface Order {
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

export interface ContactRequest {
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

const TOKEN_KEY = "kisanlink_token";
const USER_KEY = "kisanlink_logged_in_user";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as User) : null;
}

function setSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error || "Something went wrong", res.status);
  }

  return data as T;
}

// ---------- Auth ----------

export async function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  location: string;
  password: string;
  role: Role;
}): Promise<User> {
  const data = await request<{ token: string; user: User }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  setSession(data.token, data.user);
  return data.user;
}

export async function loginUser(input: {
  email: string;
  password: string;
  role: Role;
}): Promise<User> {
  const data = await request<{ token: string; user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  setSession(data.token, data.user);
  return data.user;
}

export function logout() {
  clearSession();
}

// ---------- Products ----------

export async function fetchProducts(params?: {
  search?: string;
  location?: string;
  maxPrice?: string;
}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.location) query.set("location", params.location);
  if (params?.maxPrice) query.set("maxPrice", params.maxPrice);
  const qs = query.toString();
  return request<Product[]>(`/products${qs ? `?${qs}` : ""}`);
}

export async function fetchMyProducts(): Promise<Product[]> {
  return request<Product[]>("/products/mine");
}

export async function fetchProduct(id: string): Promise<Product> {
  return request<Product>(`/products/${id}`);
}

export async function createProduct(input: {
  name: string;
  price: number;
  unit?: string;
  location: string;
  quantity?: number;
  description?: string;
  image?: string;
}): Promise<Product> {
  return request<Product>("/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateProduct(
  id: string,
  input: Partial<{
    name: string;
    price: number;
    unit: string;
    location: string;
    quantity: number;
    description: string;
    image: string;
  }>
): Promise<Product> {
  return request<Product>(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  return request<void>(`/products/${id}`, { method: "DELETE" });
}

// ---------- Orders ----------

export async function createOrder(input: {
  productId: string;
  quantity: number;
  address: string;
  buyerName?: string;
  buyerEmail?: string;
}): Promise<Order> {
  return request<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function fetchMyOrders(): Promise<Order[]> {
  return request<Order[]>("/orders/mine");
}

export async function fetchReceivedOrders(): Promise<Order[]> {
  return request<Order[]>("/orders/received");
}

export async function updateOrderStatus(
  id: string,
  status: Order["status"]
): Promise<Order> {
  return request<Order>(`/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// ---------- Contact requests ----------

export async function sendContactRequest(input: {
  productId: string;
  buyerName: string;
  buyerEmail: string;
  message: string;
}): Promise<ContactRequest> {
  return request<ContactRequest>("/contact", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
export async function fetchReceivedContactRequests(): Promise<ContactRequest[]> {
  return request<ContactRequest[]>("/contact/received");
}
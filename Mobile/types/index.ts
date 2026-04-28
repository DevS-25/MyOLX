// ─── Domain types ────────────────────────────────────────────────────────────

export interface AppUser {
  id: number;
  email: string;
  name: string;
  picture: string;
  sellerVerified: boolean;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  location: string;
  sold: boolean;
  createdAt: string;
  seller: AppUser;
}

export interface Order {
  id: number;
  product: Product;
  buyer: AppUser;
  seller: AppUser;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  createdAt: string;
}

// ─── API shapes ──────────────────────────────────────────────────────────────

export interface AuthResponse {
  token: string;
  user: AppUser;
}

export interface ProductPage {
  content: Product[];
  totalPages: number;
  totalElements: number;
  number: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

export const CATEGORIES = [
  "All",
  "Electronics",
  "Mobiles",
  "Vehicles",
  "Furniture",
  "Clothing",
  "Books",
  "Sports",
  "Toys",
  "Home & Garden",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

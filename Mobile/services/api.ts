import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { AuthResponse, Order, Product, ProductPage } from "../types";

// ─── Base URL ────────────────────────────────────────────────────────────────
// Change to your machine's LAN IP when testing on a physical device.
// e.g. "http://192.168.1.100:8080/api"
// 10.0.2.2 = Android emulator shortcut to localhost
// Use your LAN IP (192.168.29.190) when testing on a real physical device
export const API_BASE_URL = "http://10.0.2.2:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT from secure storage on every request
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("jwt_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authApi = {
  loginWithGoogle: (idToken: string): Promise<AuthResponse> =>
    api.post("/auth/google", { idToken }).then((r) => r.data),
};

// ─── Products ────────────────────────────────────────────────────────────────

export const productApi = {
  list: (params: {
    q?: string;
    category?: string;
    page?: number;
    size?: number;
  }): Promise<ProductPage> => api.get("/products", { params }).then((r) => r.data),

  get: (id: number): Promise<Product> =>
    api.get(`/products/${id}`).then((r) => r.data),

  create: (data: {
    title: string;
    description: string;
    price: number;
    category: string;
    images: string[];
    location: string;
  }): Promise<Product> => api.post("/products", data).then((r) => r.data),

  update: (id: number, data: Partial<Product>): Promise<Product> =>
    api.put(`/products/${id}`, data).then((r) => r.data),

  delete: (id: number): Promise<void> =>
    api.delete(`/products/${id}`).then(() => undefined),

  placeOrder: (id: number): Promise<Order> =>
    api.post(`/products/${id}/order`).then((r) => r.data),
};

// ─── User / Aadhaar ──────────────────────────────────────────────────────────

export const userApi = {
  me: () => api.get("/users/me").then((r) => r.data),

  sendAadhaarOtp: (aadhaarNumber: string) =>
    api
      .post("/users/me/aadhaar/send-otp", { aadhaarNumber })
      .then((r) => r.data),

  verifyAadhaarOtp: (aadhaarNumber: string, otp: string) =>
    api
      .post("/users/me/aadhaar/verify-otp", { aadhaarNumber, otp })
      .then((r) => r.data),

  myListings: (): Promise<Product[]> =>
    api.get("/users/me/listings").then((r) => r.data),

  myBuyingOrders: (): Promise<Order[]> =>
    api.get("/users/me/orders/buying").then((r) => r.data),

  mySellingOrders: (): Promise<Order[]> =>
    api.get("/users/me/orders/selling").then((r) => r.data),

  updateOrderStatus: (
    orderId: number,
    status: Order["status"]
  ): Promise<Order> =>
    api
      .patch(`/users/me/orders/${orderId}/status`, { status })
      .then((r) => r.data),
};

export default api;

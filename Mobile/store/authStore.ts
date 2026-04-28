import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { AppUser } from "../types";

interface AuthState {
  token: string | null;
  user: AppUser | null;
  isLoading: boolean;

  setAuth: (token: string, user: AppUser) => Promise<void>;
  updateUser: (user: AppUser) => void;
  logout: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoading: true,

  setAuth: async (token, user) => {
    await SecureStore.setItemAsync("jwt_token", token);
    await SecureStore.setItemAsync("user_data", JSON.stringify(user));
    set({ token, user });
  },

  updateUser: (user) => {
    SecureStore.setItemAsync("user_data", JSON.stringify(user));
    set({ user });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("jwt_token");
    await SecureStore.deleteItemAsync("user_data");
    set({ token: null, user: null });
  },

  loadFromStorage: async () => {
    try {
      const token    = await SecureStore.getItemAsync("jwt_token");
      const userJson = await SecureStore.getItemAsync("user_data");
      const user     = userJson ? (JSON.parse(userJson) as AppUser) : null;
      set({ token, user });
    } finally {
      set({ isLoading: false });
    }
  },
}));

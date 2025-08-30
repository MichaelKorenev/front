import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "user" | "admin";

interface UserState {
  role: UserRole;
  isAuthenticated: boolean;
  setRole: (role: UserRole) => void;
  login: (role: UserRole) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      role: "user",
      isAuthenticated: false,
      setRole: (role) => set({ role }),
      login: (role) => set({ role, isAuthenticated: true }),
      logout: () => set({ role: "user", isAuthenticated: false }),
    }),
    {
      name: "user-storage",
    }
  )
);
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface AdminStore {
  adminToken: string | null;
  setAdminToken: (token: string) => void;
  clearAdminToken: () => void;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      adminToken: null,
      setAdminToken: (token) => set({ adminToken: token }),
      clearAdminToken: () => set({ adminToken: null }),
    }),
    {
      name: "admin-token",
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        }
        return localStorage;
      }),
    },
  ),
);

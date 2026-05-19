import { create } from "zustand";

interface UIStore {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  isAddMonitorOpen: boolean;
  setAddMonitorOpen: (open: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  isAddMonitorOpen: false,
  setAddMonitorOpen: (open) => set({ isAddMonitorOpen: open }),
}));

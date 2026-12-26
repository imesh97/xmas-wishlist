import { create } from "zustand";

type UIState = {
  drawerOpen: boolean;
  profileModalOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  setProfileModalOpen: (open: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  drawerOpen: false,
  profileModalOpen: false,
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setProfileModalOpen: (open) => set({ profileModalOpen: open }),
}));

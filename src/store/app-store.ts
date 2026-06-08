"use client";

import { create } from "zustand";
import type { AuthUser } from "@/types/entities";

interface AppState {
  user: AuthUser | null;
  sidebarOpen: boolean;
  setUser: (user: AuthUser | null) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  sidebarOpen: true,
  setUser: (user) => set({ user }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen }))
}));

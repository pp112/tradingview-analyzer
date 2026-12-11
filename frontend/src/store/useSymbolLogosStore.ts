import { create } from "zustand";

interface SymbolLogosState {
  logoIds: Record<string, string>;
  setLogoIds: (logoIds: Record<string, string>) => void;
}

export const useSymbolLogosStore = create<SymbolLogosState>((set) => ({
  logoIds: {},
  setLogoIds: (logoIds) => set({ logoIds }),
}))
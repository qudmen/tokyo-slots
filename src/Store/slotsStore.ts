import { create } from "zustand";

export type SlotsPhase = "idle" | "spinning";

type SlotsStore = {
  phase: SlotsPhase;
  startSpin: () => void;
  finishSpin: () => void;
};

export const useSlotsStore = create<SlotsStore>()((set) => ({
  phase: "idle",
  startSpin: () => set({ phase: "spinning" }),
  finishSpin: () => set({ phase: "idle" }),
}));
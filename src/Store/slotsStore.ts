import { create } from "zustand";
import { getValidBetCents } from "../game/bet";
import {
  drawWeightedSymbol,
  getSlotOutcome,
  type SlotSymbolId,
} from "../game/slotSymbols";

export type SlotsPhase = "idle" | "spinning";

export type SpinResult = {
  type: "win" | "lose";
  amountCents: number;
};

type SlotsStore = {
  balanceCents: number;
  bet: string;
  phase: SlotsPhase;
  finalSymbols: SlotSymbolId[];
  isReelsSpinning: boolean;
  result: SpinResult | null;
  isResultVisible: boolean;
  roundId: number;
  roundBetCents: number | null;
  isMuted: boolean;
  setBet: (bet: string) => void;
  toggleMute: () => void;
  startRound: () => number | null;
  stopReels: (roundId: number) => boolean;
  settleRound: (roundId: number) => boolean;
  finishRound: (roundId: number) => boolean;
  clearResult: (roundId: number) => boolean;
};

const initialSymbols: SlotSymbolId[] = ["seven", "cherry", "lemon", "orange"];
const INITIAL_BALANCE_CENTS = 10_000_000;

export const useSlotsStore = create<SlotsStore>()((set, get) => ({
  balanceCents: INITIAL_BALANCE_CENTS,
  bet: "100",
  phase: "idle",
  finalSymbols: initialSymbols,
  isReelsSpinning: false,
  result: null,
  isResultVisible: false,
  roundId: 0,
  roundBetCents: null,
  isMuted: false,
  setBet: (bet) => set({ bet }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  startRound: () => {
    const state = get();
    const betCents = getValidBetCents(state.bet, state.balanceCents);
    if (state.phase !== "idle" || betCents === null) {
      return null;
    }

    const roundId = state.roundId + 1;
    const finalSymbols = Array.from({ length: 4 }, () =>
      drawWeightedSymbol().id,
    );

    set({
      balanceCents: state.balanceCents - betCents,
      phase: "spinning",
      finalSymbols,
      isReelsSpinning: true,
      result: null,
      isResultVisible: false,
      roundId,
      roundBetCents: betCents,
    });

    return roundId;
  },
  stopReels: (roundId) => {
    const state = get();
    if (
      state.roundId !== roundId ||
      state.phase !== "spinning" ||
      !state.isReelsSpinning
    ) {
      return false;
    }

    set({ isReelsSpinning: false });
    return true;
  },
  settleRound: (roundId) => {
    const state = get();
    if (
      state.roundId !== roundId ||
      state.phase !== "spinning" ||
      state.isReelsSpinning ||
      state.result ||
      state.roundBetCents === null
    ) {
      return false;
    }

    const outcome = getSlotOutcome(state.finalSymbols);
    const amountCents = outcome
      ? Math.round(state.roundBetCents * outcome.multiplier)
      : state.roundBetCents;

    set({
      balanceCents: state.balanceCents + (outcome ? amountCents : 0),
      result: { type: outcome ? "win" : "lose", amountCents },
      isResultVisible: true,
    });

    return true;
  },
  finishRound: (roundId) => {
    const state = get();
    if (
      state.roundId !== roundId ||
      state.phase !== "spinning" ||
      state.isReelsSpinning ||
      !state.result
    ) {
      return false;
    }

    set({ phase: "idle", isResultVisible: false });
    return true;
  },
  clearResult: (roundId) => {
    const state = get();
    if (
      state.roundId !== roundId ||
      state.phase !== "idle" ||
      state.isResultVisible ||
      !state.result
    ) {
      return false;
    }

    set({ result: null });
    return true;
  },
}));
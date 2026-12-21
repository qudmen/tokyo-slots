import { useEffect, useRef, useState } from "react";
import "./App.css";
import { BalanceDisplay } from "../components/BalanceDisplay/BalanceDisplay";
import { BidControl } from "../components/BidControl/BidControl";
import { GameBrand } from "../components/GameBrand/GameBrand";
import { SlotMachine } from "../components/SlotMachine/SlotMachine";
import { SoundController } from "../components/SoundController/SoundController";
import { SpinButton } from "../components/SpinButton/SpinButton";
import { TokyoScene } from "../components/TokyoScene/TokyoScene";
import {
  WinBackdrop,
  WinPopup,
} from "../components/WinCelebration/WinCelebration";
import { useSlotsStore } from "../Store/slotsStore";

const ROUND_SPIN_DURATION = 4000;
const RESULT_DISPLAY_DURATION = 1800;
const RESULT_EXIT_DURATION = 500;
const BALANCE_ANIMATION_DURATION = 1400;

export default function App() {
  const balanceCents = useSlotsStore((state) => state.balanceCents);
  const phase = useSlotsStore((state) => state.phase);
  const finalSymbols = useSlotsStore((state) => state.finalSymbols);
  const isReelsSpinning = useSlotsStore((state) => state.isReelsSpinning);
  const result = useSlotsStore((state) => state.result);
  const isResultVisible = useSlotsStore((state) => state.isResultVisible);
  const roundId = useSlotsStore((state) => state.roundId);
  const stopReels = useSlotsStore((state) => state.stopReels);
  const settleRound = useSlotsStore((state) => state.settleRound);
  const finishRound = useSlotsStore((state) => state.finishRound);
  const clearResult = useSlotsStore((state) => state.clearResult);
  const isSpinning = phase === "spinning";
  const [displayBalanceCents, setDisplayBalanceCents] =
    useState(balanceCents);
  const displayedBalanceRef = useRef(balanceCents);

  function setupRoundTimers() {
    if (!isSpinning || roundId === 0) {
      return;
    }

    const activeRoundId = roundId;
    const resultTimer = window.setTimeout(() => {
      stopReels(activeRoundId);
      settleRound(activeRoundId);
    }, ROUND_SPIN_DURATION);
    const finishTimer = window.setTimeout(() => {
      finishRound(activeRoundId);
    }, ROUND_SPIN_DURATION + RESULT_DISPLAY_DURATION);

    return () => {
      window.clearTimeout(resultTimer);
      window.clearTimeout(finishTimer);
    };
  }

  useEffect(setupRoundTimers, [
    finishRound,
    isSpinning,
    roundId,
    settleRound,
    stopReels,
  ]);

  function setupResultExitTimer() {
    if (isSpinning || isResultVisible || !result) {
      return;
    }

    const resultRoundId = roundId;
    const resultExitTimer = window.setTimeout(() => {
      clearResult(resultRoundId);
    }, RESULT_EXIT_DURATION);

    return () => {
      window.clearTimeout(resultExitTimer);
    };
  }

  useEffect(setupResultExitTimer, [
    clearResult,
    isResultVisible,
    isSpinning,
    result,
    roundId,
  ]);

  function setupBalanceAnimation() {
    const fromCents = displayedBalanceRef.current;
    if (fromCents === balanceCents) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const startedAt = performance.now();
    let animationFrame = 0;

    function animateBalance(timestamp: number) {
      const progress = reduceMotion
        ? 1
        : Math.min(
            (timestamp - startedAt) / BALANCE_ANIMATION_DURATION,
            1,
          );
      const easedProgress = 1 - (1 - progress) ** 3;
      const nextBalance =
        fromCents + (balanceCents - fromCents) * easedProgress;

      displayedBalanceRef.current = nextBalance;
      setDisplayBalanceCents(Math.round(nextBalance));

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animateBalance);
      }
    }

    animationFrame = window.requestAnimationFrame(animateBalance);

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }

  useEffect(setupBalanceAnimation, [balanceCents]);

  return (
    <main className="game-shell">
      <section className="game-stage" aria-label="Tokyo Slots">
        <TokyoScene />
        <SoundController />
        <WinBackdrop
          result={result?.type ?? null}
          isVisible={isResultVisible}
        />
        <div className="game-canvas">
          <GameBrand />
          <SlotMachine
            isSpinning={isReelsSpinning}
            symbols={finalSymbols}
          />
          <BidControl />
          <SpinButton />
        </div>
        <div className="win-popup-anchor">
          <WinPopup
            result={result?.type ?? null}
            isVisible={isResultVisible}
            payout={formatPayout(result?.amountCents ?? 0)}
          />
        </div>
        <div className="balance-anchor">
          <BalanceDisplay value={formatBalance(displayBalanceCents)} />
        </div>
      </section>
    </main>
  );
}

function formatBalance(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(amountCents / 100)
    .replace(/,/g, " ");
}

function formatPayout(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}

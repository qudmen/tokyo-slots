import { useEffect, useState } from "react";
import "./App.css";
import { BalanceDisplay } from "../components/BalanceDisplay/BalanceDisplay";
import { BidControl } from "../components/BidControl/BidControl";
import { GameBrand } from "../components/GameBrand/GameBrand";
import { SlotMachine } from "../components/SlotMachine/SlotMachine";
import { SpinButton } from "../components/SpinButton/SpinButton";
import { TokyoScene } from "../components/TokyoScene/TokyoScene";
import {
  WinBackdrop,
  WinPopup,
} from "../components/WinCelebration/WinCelebration";
import { useSlotsStore } from "../Store/slotsStore";
import {
  drawWeightedSymbol,
  getSlotOutcome,
  type SlotSymbolId,
} from "../game/slotSymbols";

const ROUND_SPIN_DURATION = 4000;
const RESULT_DISPLAY_DURATION = 1800;
const RESULT_EXIT_DURATION = 500;
const BALANCE_ANIMATION_DURATION = 1400;
const INITIAL_BALANCE_CENTS = 10_000_000;
const MAX_BET_CENTS = 100_000;
const initialSymbols: SlotSymbolId[] = ["seven", "cherry", "lemon", "orange"];

type SpinRound = {
  betCents: number;
  balanceAfterBetCents: number;
  symbols: SlotSymbolId[];
};

type BalanceAnimation = {
  fromCents: number;
  toCents: number;
};

type SpinResult = {
  type: "win" | "lose";
  amountCents: number;
};

export default function App() {
  const [balanceCents, setBalanceCents] = useState(INITIAL_BALANCE_CENTS);
  const [bet, setBet] = useState("100");
  const [round, setRound] = useState<SpinRound | null>(null);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [isSpinResultVisible, setIsSpinResultVisible] = useState(false);
  const [isReelsSpinning, setIsReelsSpinning] = useState(false);
  const [balanceAnimation, setBalanceAnimation] =
    useState<BalanceAnimation | null>(null);
  const { phase, startSpin, finishSpin } = useSlotsStore();
  const isSpinning = phase === "spinning";

  function setupSpinRoundTimers() {
    if (!isSpinning || !round) {
      return;
    }

    const currentRound = round;

    function showRoundResult() {
      setIsReelsSpinning(false);
      const outcome = getSlotOutcome(currentRound.symbols);

      if (outcome) {
        const payoutCents = Math.round(
          currentRound.betCents * outcome.multiplier,
        );
        setSpinResult({ type: "win", amountCents: payoutCents });
        setBalanceAnimation({
          fromCents: currentRound.balanceAfterBetCents,
          toCents: currentRound.balanceAfterBetCents + payoutCents,
        });
      } else {
        setSpinResult({ type: "lose", amountCents: currentRound.betCents });
      }
      setIsSpinResultVisible(true);
    }

    function finishCurrentRound() {
      setIsSpinResultVisible(false);
      finishSpin();
    }

    const resultTimer = window.setTimeout(showRoundResult, ROUND_SPIN_DURATION);
    const finishTimer = window.setTimeout(
      finishCurrentRound,
      ROUND_SPIN_DURATION + RESULT_DISPLAY_DURATION,
    );

    function clearSpinTimers() {
      window.clearTimeout(resultTimer);
      window.clearTimeout(finishTimer);
    }

    return clearSpinTimers;
  }

  useEffect(setupSpinRoundTimers, [finishSpin, isSpinning, round]);

  function setupResultExitTimer() {
    if (isSpinning || isSpinResultVisible || !spinResult) {
      return;
    }

    function hideRoundResult() {
      setSpinResult(null);
    }

    const resultExitTimer = window.setTimeout(hideRoundResult, RESULT_EXIT_DURATION);

    function clearResultExitTimer() {
      window.clearTimeout(resultExitTimer);
    }

    return clearResultExitTimer;
  }

  useEffect(setupResultExitTimer, [
    isSpinResultVisible,
    isSpinning,
    spinResult,
  ]);

  function setupBalanceAnimation() {
    if (!balanceAnimation) {
      return;
    }

    const animation = balanceAnimation;
    const startedAt = performance.now();
    let animationFrame = 0;

    function animateBalance(timestamp: number) {
      const progress = Math.min(
        (timestamp - startedAt) / BALANCE_ANIMATION_DURATION,
        1,
      );
      const easedProgress = 1 - (1 - progress) ** 3;
      const nextBalance =
        animation.fromCents +
        (animation.toCents - animation.fromCents) * easedProgress;

      setBalanceCents(Math.round(nextBalance));

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animateBalance);
      } else {
        setBalanceAnimation(null);
      }
    }

    animationFrame = window.requestAnimationFrame(animateBalance);

    function cancelBalanceAnimation() {
      window.cancelAnimationFrame(animationFrame);
    }

    return cancelBalanceAnimation;
  }

  useEffect(setupBalanceAnimation, [balanceAnimation]);

  function handleSpin() {
    if (phase !== "idle" || balanceAnimation) {
      return;
    }

    const normalizedBet = bet.trim();

    if (!/^\d+(?:\.\d{0,2})?$/.test(normalizedBet)) {
      return;
    }

    const betCents = Math.round(Number(normalizedBet) * 100);
    const maxBetCents = Math.min(MAX_BET_CENTS, balanceCents);

    if (betCents < 100 || betCents > maxBetCents) {
      return;
    }

    const symbols = Array.from({ length: 4 }, drawSymbolId);
    const balanceAfterBetCents = balanceCents - betCents;
    setIsSpinResultVisible(false);
    setIsReelsSpinning(true);
    setBalanceAnimation({
      fromCents: balanceCents,
      toCents: balanceAfterBetCents,
    });
    setRound({ betCents, balanceAfterBetCents, symbols });
    startSpin();
  }

  const displayedSymbols = round?.symbols ?? initialSymbols;
  const isPayoutAnimating = balanceAnimation !== null;

  return (
    <main className="game-shell">
      <section className="game-stage" aria-label="Tokyo Slots">
        <TokyoScene />
        <WinBackdrop
          result={spinResult?.type ?? null}
          isVisible={isSpinResultVisible}
        />
        <div className="game-canvas">
          <GameBrand />
          <SlotMachine
            isSpinning={isReelsSpinning}
            symbols={displayedSymbols}
          />
          <BidControl
            balance={balanceCents / 100}
            value={bet}
            onValueChange={setBet}
          />
          <SpinButton
            isSpinning={isSpinning}
            isDisabled={isPayoutAnimating}
            onSpin={handleSpin}
          />
        </div>
        <div className="win-popup-anchor">
          <WinPopup
            result={spinResult?.type ?? null}
            isVisible={isSpinResultVisible}
            payout={formatPayout(spinResult?.amountCents ?? 0)}
          />
        </div>
        <div className="balance-anchor">
          <BalanceDisplay value={formatBalance(balanceCents)} />
        </div>
      </section>
    </main>
  );
}

function drawSymbolId() {
  return drawWeightedSymbol().id;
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
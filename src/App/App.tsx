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
  const phase = useSlotsStore((state) => state.phase);
  const startSpin = useSlotsStore((state) => state.startSpin);
  const finishSpin = useSlotsStore((state) => state.finishSpin);
  const isSpinning = phase === "spinning";

  useEffect(() => {
    if (!isSpinning || !round) {
      return;
    }

    const resultTimer = window.setTimeout(() => {
      setIsReelsSpinning(false);
      const outcome = getSlotOutcome(round.symbols);

      if (outcome) {
        const payoutCents = Math.round(round.betCents * outcome.multiplier);
        setSpinResult({ type: "win", amountCents: payoutCents });
        setBalanceAnimation({
          fromCents: round.balanceAfterBetCents,
          toCents: round.balanceAfterBetCents + payoutCents,
        });
      } else {
        setSpinResult({ type: "lose", amountCents: round.betCents });
      }
      setIsSpinResultVisible(true);
    }, ROUND_SPIN_DURATION);

    const finishTimer = window.setTimeout(() => {
      setIsSpinResultVisible(false);
      finishSpin();
    }, ROUND_SPIN_DURATION + RESULT_DISPLAY_DURATION);

    return () => {
      window.clearTimeout(resultTimer);
      window.clearTimeout(finishTimer);
    };
  }, [finishSpin, isSpinning, round]);

  useEffect(() => {
    if (isSpinning || isSpinResultVisible || !spinResult) {
      return;
    }

    const resultExitTimer = window.setTimeout(
      () => setSpinResult(null),
      RESULT_EXIT_DURATION,
    );

    return () => window.clearTimeout(resultExitTimer);
  }, [isSpinResultVisible, isSpinning, spinResult]);

  useEffect(() => {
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

    return () => window.cancelAnimationFrame(animationFrame);
  }, [balanceAnimation]);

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

    const symbols = Array.from({ length: 4 }, () => drawWeightedSymbol().id);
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
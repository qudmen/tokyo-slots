import { useState } from "react";
import "./BidControl.css";
import { MinusButton } from "./components/MinusButton/MinusButton";
import { BidInput } from "./components/BidInput/BidInput";
import { PlaceBidLabel } from "./components/PlaceBidLabel/PlaceBidLabel";
import { PlusButton } from "./components/PlusButton/PlusButton";
import {
  getBetError,
  getMaxBetCents,
  MIN_BET_CENTS,
} from "../../game/bet";
import { useSlotsStore } from "../../Store/slotsStore";

export function BidControl() {
  const [touched, setTouched] = useState(false);
  const balanceCents = useSlotsStore((state) => state.balanceCents);
  const value = useSlotsStore((state) => state.bet);
  const setBet = useSlotsStore((state) => state.setBet);
  const maxCents = getMaxBetCents(balanceCents);
  const error = touched ? getBetError(value, balanceCents) : "";

  function handleValueChange(nextValue: string) {
    setTouched(true);
    setBet(nextValue);
  }

  function stepBet(step: -1 | 1) {
    if (maxCents < MIN_BET_CENTS) {
      setTouched(true);
      return;
    }

    const normalizedValue = value.trim();
    const canParseValue = /^\d+(?:\.\d{0,2})?$/.test(normalizedValue);
    const currentCents = canParseValue
      ? Math.round(Number(normalizedValue) * 100)
      : 0;
    const boundedCurrentCents = canParseValue
      ? Math.max(MIN_BET_CENTS, Math.min(maxCents, currentCents))
      : 0;
    const nextCents = Math.max(
      MIN_BET_CENTS,
      Math.min(maxCents, boundedCurrentCents + (canParseValue ? step * 100 : 0)),
    );
    const nextValue = (nextCents / 100).toFixed(2).replace(/\.?0+$/, "");

    setTouched(true);
    setBet(nextValue);
  }

  function handlePlusClick() {
    stepBet(1);
  }

  function handleMinusClick() {
    stepBet(-1);
  }

  return (
    <section className="bid-control" aria-label="Bet amount">
      <PlaceBidLabel />
      <MinusButton onClick={handleMinusClick} />
      <BidInput
        value={value}
        error={error}
        onChange={handleValueChange}
      />
      <PlusButton onClick={handlePlusClick} />
      {error && (
        <span id="bid-control-error" className="bid-control__error" role="alert">
          {error}
        </span>
      )}
    </section>
  );
}



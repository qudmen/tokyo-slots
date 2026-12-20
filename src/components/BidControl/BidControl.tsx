import { useState } from "react";
import "./BidControl.css";
import { MinusButton } from "./components/MinusButton/MinusButton";
import { BidInput } from "./components/BidInput/BidInput";
import { PlaceBidLabel } from "./components/PlaceBidLabel/PlaceBidLabel";
import { PlusButton } from "./components/PlusButton/PlusButton";

type BidControlProps = {
  balance: number;
  value: string;
  onValueChange: (value: string) => void;
};

function getBetError(value: string, maxBet: number) {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return "Enter a bet amount";
  }

  if (!/^\d+(?:\.\d{0,2})?$/.test(normalizedValue)) {
    return "Enter a number with up to two decimal places";
  }

  const amount = Number(normalizedValue);

  if (!Number.isFinite(amount) || amount < 1 || amount > maxBet) {
    return `Bet must be between 1 and ${maxBet}`;
  }

  return "";
}

export function BidControl({ balance, value, onValueChange }: BidControlProps) {
  const [touched, setTouched] = useState(false);
  const maxBet = Math.min(1000, balance);
  const error = touched ? getBetError(value, maxBet) : "";

  function handleValueChange(nextValue: string) {
    setTouched(true);
    onValueChange(nextValue);
  }

  function stepBet(step: -1 | 1) {
    const maxCents = Math.floor(maxBet * 100);

    if (maxCents < 100) {
      setTouched(true);
      return;
    }

    const normalizedValue = value.trim();
    const canParseValue = /^\d+(?:\.\d{0,2})?$/.test(normalizedValue);
    const currentCents = canParseValue
      ? Math.round(Number(normalizedValue) * 100)
      : 0;
    const boundedCurrentCents = canParseValue
      ? Math.max(100, Math.min(maxCents, currentCents))
      : 0;
    const nextCents = Math.max(
      100,
      Math.min(maxCents, boundedCurrentCents + (canParseValue ? step * 100 : 0)),
    );
    const nextValue = (nextCents / 100).toFixed(2).replace(/\.?0+$/, "");

    setTouched(true);
    onValueChange(nextValue);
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


